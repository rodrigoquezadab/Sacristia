"""Compresión ligera de fotos para la web.

Uso:
    python tools/optimizar_imagenes.py <carpeta_origen> <carpeta_destino> [prefijo]

- Corrige la orientación según el EXIF del teléfono.
- Reduce el lado mayor a 1600 px (no agranda las fotos pequeñas).
- Guarda JPEG progresivo, calidad 82.
- Quita los metadatos EXIF (incluida la ubicación GPS).
- Omite duplicados exactos (mismo contenido) y no sobrescribe archivos existentes.
"""
import hashlib
import os
import re
import sys

from PIL import Image, ImageOps

LADO_MAX = 1600
CALIDAD = 82
EXTENSIONES = ('.jpg', '.jpeg', '.png', '.webp', '.heic')


def nombre_destino(archivo, prefijo):
    base = os.path.splitext(archivo)[0]
    m = re.search(r'(\d{8})_(\d{6})', base)
    if m:
        base = f'{m.group(1)}-{m.group(2)}'
    base = re.sub(r'[^a-z0-9-]+', '-', base.lower()).strip('-')
    return f'{prefijo}-{base}.jpg' if prefijo else f'{base}.jpg'


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    origen, destino = sys.argv[1], sys.argv[2]
    prefijo = sys.argv[3] if len(sys.argv) > 3 else ''
    os.makedirs(destino, exist_ok=True)

    vistos = set()
    total_antes = total_despues = 0
    for archivo in sorted(os.listdir(origen)):
        if not archivo.lower().endswith(EXTENSIONES):
            continue
        ruta = os.path.join(origen, archivo)
        with open(ruta, 'rb') as f:
            huella = hashlib.sha1(f.read()).hexdigest()
        if huella in vistos:
            print(f'  duplicado, se omite: {archivo}')
            continue
        vistos.add(huella)

        salida = os.path.join(destino, nombre_destino(archivo, prefijo))
        if os.path.exists(salida):
            print(f'  ya existe, se omite: {os.path.basename(salida)}')
            continue

        with Image.open(ruta) as im:
            im = ImageOps.exif_transpose(im).convert('RGB')
            im.thumbnail((LADO_MAX, LADO_MAX), Image.LANCZOS)
            im.save(salida, 'JPEG', quality=CALIDAD, optimize=True, progressive=True)
            tam = im.size

        antes, despues = os.path.getsize(ruta), os.path.getsize(salida)
        total_antes += antes
        total_despues += despues
        print(f'  {archivo} -> {os.path.basename(salida)} {tam[0]}x{tam[1]} '
              f'{antes // 1024} KB -> {despues // 1024} KB')

    if total_antes:
        print(f'Total: {total_antes / 1048576:.1f} MB -> {total_despues / 1048576:.1f} MB')


if __name__ == '__main__':
    main()
