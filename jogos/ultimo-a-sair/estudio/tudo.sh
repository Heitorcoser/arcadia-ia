#!/bin/sh
# refaz tudo na ordem certa
cd "$(dirname "$0")" && python3 mobilia.py && python3 luz.py && python3 malha.py
