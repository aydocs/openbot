import sys
from pathlib import Path
from pocketsphinx import Decoder

decoder = Decoder(kws=str(Path(__file__).with_name("keywords.txt")), samprate=16000, loglevel="ERROR")
recent = bytearray()
while block := sys.stdin.buffer.read(16000):
    recent.extend(block)
    del recent[:-96000]
    decoder.start_utt()
    decoder.process_raw(bytes(recent), False, False)
    decoder.end_utt()
    if decoder.hyp():
        words = [(s.word.strip(), s.start_frame, s.end_frame) for s in decoder.seg()]
        ends = [end for word, _, end in words if word == "hey"]
        if any(-3 <= start - end <= 45 for word, start, _ in words if word == "open bot" for end in ends):
            print("wake", flush=True)
            break
