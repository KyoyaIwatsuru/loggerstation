import time
import threading
from datetime import datetime as dt
from random import random

class SampleSensor(threading.Thread):
    def __init__(self, callback):
        super(SampleSensor, self).__init__()
        self.stop_event = threading.Event()
        self.callback = callback
        self.setDaemon(True)

    def stop(self):
        self.stop_event.set()

    def run(self):
        while not self.stop_event.is_set():
            self.callback(("%d,%f" %(dt.utcnow().timestamp()*1000, random())))
            time.sleep(0.01)
