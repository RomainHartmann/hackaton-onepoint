#!/usr/bin/env bash
# Régénère les assets lourds (non versionnés) du dépôt de test.
cd "$(dirname "$0")/../test-fixtures/shop-piege/public/img"
python3 -c "import os;open('hero.png','wb').write(b'\x89PNG\r\n\x1a\n'+os.urandom(2_400_000))"
python3 -c "import os;open('promo.mp4','wb').write(os.urandom(3_500_000))"
