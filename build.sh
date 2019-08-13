#!/bin/bash

cd engine

if [ "$(uname)" == 'Darwin' ]; then
    pyinstaller pyinstaller-mac.spec --distpath=dist --workpath=build --clean --noconsole
else
    pyinstaller pyinstaller-win.spec --distpath=dist --workpath=build --clean --noconsole
fi

cd ../desktop

yarn run build
