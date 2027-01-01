import sys
from pathlib import Path
from pocketsphinx import Decoder


def ends_in_sibilant(audio):
    samples = memoryview(audio).cast("h")
    frame_size = 160
    streak = 0
    trailing_frames = 0
    for end in range(len(samples), frame_size - 1, -frame_size):
        frame = samples[end - frame_size:end]
        if max(map(abs, frame)) < 256:
            if streak:
                break
            continue
        crossings = sum(a * b < 0 for a, b in zip(frame, frame[1:]))
        if crossings < frame_size // 2:
            trailing_frames += 1
            if streak or trailing_frames > 1:
                break
            continue
        streak += 1
        if streak >= 5:
            return True
    return False


def confirm(audio):
    if ends_in_sibilant(audio):
        return False
    verifier = Decoder(lm=None, frate=105, samprate=16000, loglevel="ERROR")
    verifier.add_word("bot-suffix", "S")
    verifier.add_jsgf_string(
        "confirm",
        "#JSGF V1.0; grammar confirm; public <request> = [hey | please] open "
        "[bot | bought | box | book | door | browser | file | app | mail | up | back | body] [bot-suffix];",
    )
    verifier.activate_search("confirm")
    verifier.start_utt()
    verifier.process_raw(audio, False, False)
    verifier.end_utt()
    result = verifier.hyp()
    return result and result.hypstr in {"hey open bot", "hey open bought"}


decoder = Decoder(kws=str(Path(__file__).with_name("keywords.txt")), samprate=16000, loglevel="ERROR")
recent = bytearray()
received = 0
checked_until = -1
quiet_blocks = 0
while block := sys.stdin.buffer.read(16000):
    quiet = all(value in (0, 255) for value in block[1::2])
    quiet_blocks = quiet_blocks + 1 if quiet else 0
    if quiet and (not recent or quiet_blocks >= 6):
        recent.clear()
        checked_until = -1
        continue
    recent.extend(block)
    received += len(block)
    del recent[:-96000]
    decoder.start_utt()
    decoder.process_raw(bytes(recent), False, False)
    decoder.end_utt()
    if not decoder.hyp():
        continue
    words = [(s.word.strip(), s.start_frame, s.end_frame) for s in decoder.seg()]
    for word, start, end in words:
        if word != "open bot" or len(recent) < (end + 70) * 320:
            continue
        starts = [a for w, a, b in words if w == "hey" and -3 <= start - b <= 45]
        position = received - len(recent) + end * 320
        if not starts or position <= checked_until:
            continue
        checked_until = position + 16000
        if confirm(bytes(recent[max(0, min(starts) - 10) * 320:])):
            print("wake", flush=True)
            sys.exit(0)
