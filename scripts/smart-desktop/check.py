import unittest
from wake import packet, wake


class WakeTest(unittest.TestCase):
    def test_packet(self):
        address = "02:01:02:03:04:05"
        data, target = wake(address, lambda data, target: (data, target))
        self.assertEqual(data, b"\xff" * 6 + bytes.fromhex("020102030405") * 16)
        self.assertEqual(target, ("255.255.255.255", 9))
        self.assertEqual(packet(address.replace(":", "-")), data)

    def test_invalid(self):
        for value in ["ff:ff:ff:ff:ff:ff", "00:00:00:00:00:00", "bad", "01:02:03:04:05:06"]:
            with self.assertRaises(ValueError):
                packet(value)


if __name__ == "__main__":
    unittest.main()
