#!/bin/bash

for f in `\find . -maxdepth 3 -type f -name requirements.txt`; do
    pip install -r $f
done
