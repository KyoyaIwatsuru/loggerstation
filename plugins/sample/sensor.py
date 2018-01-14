import time
import threading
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
            self.callback(("%d,%f" %(time.time(), random())))
            time.sleep(0.01)
