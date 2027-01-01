import argparse
import re
import socket


def packet(mac):
    if not re.fullmatch(r"[0-9a-fA-F]{2}([:-])(?:[0-9a-fA-F]{2}\1){4}[0-9a-fA-F]{2}", mac):
        raise ValueError("Geçersiz MAC adresi")
    address = bytes.fromhex(mac.replace(":", "").replace("-", ""))
    if address[0] & 1 or not any(address):
        raise ValueError("Tek bir cihazın MAC adresini gir")
    return bytes([255]) * 6 + address * 16


def wake(mac, send):
    return send(packet(mac), ("255.255.255.255", 9))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Aynı ağdaki bilgisayarı uyandır")
    parser.add_argument("mac")
    args = parser.parse_args()
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)
        try:
            wake(args.mac, sock.sendto)
        except (OSError, ValueError) as error:
            parser.error(str(error))
    print("Uyandırma paketi gönderildi. Bilgisayarın açıldığı henüz doğrulanmadı.")
