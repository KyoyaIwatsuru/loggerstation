# -*- mode: python -*-

import sys
from pathlib import Path

block_cipher = None

python_dll = Path(sys.executable).with_name("python35.dll")
extra_binaries = [(str(python_dll), ".")] if python_dll.exists() else []

a = Analysis(['main.py'],
             binaries=extra_binaries,
             datas=[('..\\plugins\\', 'plugins')],
             hiddenimports=['pkg_resources.py2_warn', 'numpy', 'sklearn'],
             hookspath=['hooks'],
             runtime_hooks=[],
             excludes=[],
             win_no_prefer_redirects=False,
             win_private_assemblies=False,
             cipher=block_cipher)
pyz = PYZ(a.pure, a.zipped_data,
             cipher=block_cipher)
exe = EXE(pyz,
          a.scripts,
          a.binaries,
          a.zipfiles,
          a.datas,
          name='LoggerStation-Engine',
          debug=False,
          strip=False,
          upx=True,
          console=True )
