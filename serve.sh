#!/bin/bash

trap killall SIGINT

killall(){
    kill 0
}

engine () {
    cd engine && python main.py
}

desktop () {
    cd desktop && yarn dev
}

engine &
desktop &
wait
