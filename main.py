#!/usr/bin/env python3
"""Penyalin gambar entry News Image yang sudah diperiksa.

Program ini memastikan berkas entry.png yang duduk di samping skrip
adalah sebuah PNG utuh berukuran 1024x1024, lalu menyalinnya apa adanya
ke direktori keluaran. Tidak ada piksel yang diubah di sini.
"""

import hashlib
import os
import struct
import sys
import zlib

NAMA_BERKAS = "entry.png"
BATAS_BAWAH = 1000
BATAS_ATAS = 1048576
TANDA_PNG = b"\x89PNG\r\n\x1a\n"
LEBAR_HARAPAN = 1024
TINGGI_HARAPAN = 1024


def gagal(pesan):
    print(f"GAGAL: {pesan}", file=sys.stderr)
    return 1


def main():
    folder_skrip = os.path.dirname(os.path.abspath(__file__))
    sumber = os.path.join(folder_skrip, NAMA_BERKAS)
    try:
        with open(sumber, "rb") as pegangan:
            isi = pegangan.read()
    except OSError as salah:
        return gagal(f"tidak bisa membaca {NAMA_BERKAS}: {salah}")

    ukuran = len(isi)
    if ukuran < BATAS_BAWAH:
        return gagal(f"berkas terlalu kecil: {ukuran} byte (minimal {BATAS_BAWAH})")
    if ukuran > BATAS_ATAS:
        return gagal(f"berkas terlalu besar: {ukuran} byte (maksimal {BATAS_ATAS})")

    if isi[:8] != TANDA_PNG:
        return gagal("8 byte pertama bukan tanda tangan PNG")

    posisi = 8
    jumlah_chunk = 0
    pertama = True
    ketemu_iend = False

    while posisi < len(isi):
        if posisi + 8 > len(isi):
            return gagal("chunk terpotong: panjang dan tipe tidak lengkap")
        (panjang,) = struct.unpack(">I", isi[posisi:posisi + 4])
        tipe = isi[posisi + 4:posisi + 8]
        awal_data = posisi + 8
        akhir_data = awal_data + panjang
        if akhir_data + 4 > len(isi):
            return gagal(f"chunk {tipe!r} terpotong: isi dan CRC tidak lengkap")
        data = isi[awal_data:akhir_data]
        (crc_tersimpan,) = struct.unpack(">I", isi[akhir_data:akhir_data + 4])
        crc_hitung = zlib.crc32(tipe)
        crc_hitung = zlib.crc32(data, crc_hitung)
        if crc_hitung != crc_tersimpan:
            return gagal(f"CRC chunk {tipe!r} tidak cocok")
        jumlah_chunk += 1

        if pertama:
            pertama = False
            if tipe != b"IHDR":
                return gagal("chunk pertama bukan IHDR")
            if panjang != 13:
                return gagal(f"IHDR panjangnya {panjang}, harus 13")
            (lebar, tinggi) = struct.unpack(">II", data[:8])
            if lebar != LEBAR_HARAPAN or tinggi != TINGGI_HARAPAN:
                return gagal(f"dimensi {lebar}x{tinggi}, harus 1024x1024")

        posisi = akhir_data + 4
        if tipe == b"IEND":
            if panjang != 0:
                return gagal(f"IEND membawa {panjang} byte, harus kosong")
            ketemu_iend = True
            break

    if not ketemu_iend:
        return gagal("file habis sebelum chunk IEND")
    if posisi != len(isi):
        return gagal(f"ada {len(isi) - posisi} byte tersisa setelah IEND")

    tujuan_dir = os.environ.get("MAKEFUN_OUTPUT_DIR", "/output")
    try:
        os.makedirs(tujuan_dir, exist_ok=True)
    except OSError as salah:
        return gagal(f"tidak bisa membuat direktori {tujuan_dir}: {salah}")
    tujuan = os.path.join(tujuan_dir, NAMA_BERKAS)
    try:
        with open(tujuan, "wb") as pegangan:
            pegangan.write(isi)
    except OSError as salah:
        return gagal(f"tidak bisa menulis {tujuan}: {salah}")

    try:
        with open(tujuan, "rb") as pegangan:
            salinan = pegangan.read()
    except OSError as salah:
        return gagal(f"tidak bisa membaca ulang {tujuan}: {salah}")
    if salinan != isi:
        return gagal("salinan di direktori tujuan berbeda dari aslinya")

    sidik = hashlib.sha256(isi).hexdigest()
    print(f"OK: {NAMA_BERKAS} {LEBAR_HARAPAN}x{TINGGI_HARAPAN}, {ukuran} byte, "
          f"{jumlah_chunk} chunk, disalin ke {tujuan} (sha256 {sidik})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
