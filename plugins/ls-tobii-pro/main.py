# coding: utf-8

import os
import sys
import time
import math
import numpy as np
from datetime import datetime as dt
from PIL import ImageGrab
from interface import LSPlugin
from interface import LSRecorder

sys.path.append(os.path.dirname(__file__))
sys.path.append(os.path.join(os.path.dirname(__file__), "vendor", "64"))

IS_TOBII_PRO_SUPPORTED = True
if os.name != "nt":
    IS_TOBII_PRO_SUPPORTED = False

try:
    from ctypes import windll
    import tobii_research as tr
except Exception as e:
    IS_SUPPORTED = False
    print(e)

MINIMUM_FIXATION_COUNT = 9
MINIMUM_FIXATION_SIZE = 50
LARGE_FIXATION_SIZE = 80


class TobiiProPlugin(LSPlugin):

    def __init__(self):
        self.cd = os.path.dirname(__file__)
        super().__init__(interface_path=os.path.join(self.cd, "interface.json"))
        self.is_supported = IS_TOBII_PRO_SUPPORTED
        self.eyetracker = False
        self.is_counting_fixation = False
        self.times = []
        self.X = []
        self.Y = []
        self.P = []
        self.times_queue = []
        self.X_queue = []
        self.Y_queue = []
        self.P_queue = []

        self.scale = 1.0
        if os.name == "nt":
            windll.user32.SetProcessDPIAware()
            dc = windll.user32.GetDC(None)
            LOGPIXELSX = 88
            self.scale = windll.gdi32.GetDeviceCaps(dc, LOGPIXELSX) / 96.0

        img = ImageGrab.grab()
        self.screen_w = img.width/self.scale
        self.screen_h = img.height/self.scale

    def connect(self, arguments):
        check = super().connect()
        if check["response"] != "":
            return check

        eyetrackers = tr.find_all_eyetrackers()
        if len(eyetrackers) > 0:
            self.eyetracker = eyetrackers[0]
            self.eyetracker.subscribe_to(tr.EYETRACKER_GAZE_DATA, self.on_sample, as_dictionary=True)
            print("Address: ", self.eyetracker.address)
            print("Model: ", self.eyetracker.model)
            print("Serial number: ", self.eyetracker.serial_number)
        else:
            super.disconnect()
            return {"response": "failure",
                    "message": "An eye tracker is not plugged."}

        self.is_counting_fixation = False
        self.last_fixation = False
        return {"response": "succeeded"}

    def disconnect(self, arguments):
        check = super().disconnect()
        if check["response"] != "":
            return check

        self.eyetracker.unsubscribe_from(tr.EYETRACKER_GAZE_DATA, self.on_sample)
        self.eyetracker = False
        return {"response": "succeeded"}

    def calibrate(self, arguments):
        check = super().calibrate()
        if check["response"] != "":
            return check

        calibration = tr.ScreenBasedCalibration(self.eyetracker)
        calibration.enter_calibration_mode()
        points_to_calibrate = [(0.5, 0.5), (0.1, 0.1), (0.1, 0.9), (0.9, 0.1), (0.9, 0.9)]
        for point in points_to_calibrate:
            print("Show a point on screen at {0}.".format(point))

            time.sleep(0.7)

            print("Collecting data at {0}.".format(point))
            if calibration.collect_data(point[0], point[1]) != tr.CALIBRATION_STATUS_SUCCESS:
                calibration.collect_data(point[0], point[1])

        print("Computing and applying calibration.")
        calibration_result = calibration.compute_and_apply()
        print("Compute and apply returned {0} and collected at {1} points.".format(calibration_result.status, len(calibration_result.calibration_points)))

        recalibrate_point = (0.1, 0.1)
        print("Removing calibration point at {0}.".format(recalibrate_point))
        calibration.discard_data(recalibrate_point[0], recalibrate_point[1])

        print("Show a point on screen at {0}.".format(recalibrate_point))
        calibration.collect_data(recalibrate_point[0], recalibrate_point[1])

        print("Computing and applying calibration.")
        calibration_result = calibration.compute_and_apply()
        print("Compute and apply returned {0} and collected at {1} points.".format(calibration_result.status, len(calibration_result.calibration_points)))

        calibration.leave_calibration_mode()
        return {"response": "succeeded"}

    def on_sample(self, sample):
        x = (sample["right_gaze_point_on_display_area"][0]*self.screen_w + sample["left_gaze_point_on_display_area"][0]*self.screen_w)*0.5
        y = (sample["right_gaze_point_on_display_area"][1]*self.screen_h + sample["left_gaze_point_on_display_area"][1]*self.screen_h)*0.5
        p = (sample["right_pupil_diameter"] + sample["left_pupil_diameter"])*0.5
        raw_gaze_string = "%d,%d,%f,%f,%f,%d,%f,%f,%f,%f,%f,%f,%f,%f,%f,%d,%f,%d,%f,%f,%f,%f,%f,%f,%f,%f,%f,%d,%f" % (
            sample["system_time_stamp"],
            sample["device_time_stamp"],
            x, y, p,
            sample["left_gaze_origin_validity"],
            sample["left_gaze_origin_in_user_coordinate_system"][0],
            sample["left_gaze_origin_in_user_coordinate_system"][1],
            sample["left_gaze_origin_in_user_coordinate_system"][2],
            sample["left_gaze_point_in_user_coordinate_system"][0],
            sample["left_gaze_point_in_user_coordinate_system"][1],
            sample["left_gaze_origin_in_trackbox_coordinate_system"][0],
            sample["left_gaze_origin_in_trackbox_coordinate_system"][1],
            sample["left_gaze_point_on_display_area"][0],
            sample["left_gaze_point_on_display_area"][1],
            sample["left_pupil_validity"],
            sample["left_pupil_diameter"],
            sample["right_gaze_origin_validity"],
            sample["right_gaze_origin_in_user_coordinate_system"][0],
            sample["right_gaze_origin_in_user_coordinate_system"][1],
            sample["right_gaze_origin_in_user_coordinate_system"][2],
            sample["right_gaze_point_in_user_coordinate_system"][0],
            sample["right_gaze_point_in_user_coordinate_system"][1],
            sample["right_gaze_origin_in_trackbox_coordinate_system"][0],
            sample["right_gaze_origin_in_trackbox_coordinate_system"][1],
            sample["right_gaze_point_on_display_area"][0],
            sample["right_gaze_point_on_display_area"][1],
            sample["right_pupil_validity"],
            sample["right_pupil_diameter"])

        if LSRecorder().is_recording:
            LSRecorder().write_to("tobii_pro_gaze.csv", str(dt.utcnow().timestamp()*1000)+","+raw_gaze_string, flush=False)

        if sample["right_gaze_origin_validity"] == 1 and sample["left_gaze_origin_validity"] == 1:
            t = sample["system_time_stamp"]/1000
            self.stream("raw", "%f,%f,%f,%f" % (t, x, y, p))
            self.detectFixation(t, x, y, p)

    def detectFixation(self, t, x, y, p):
        if self.is_counting_fixation:
            self.times.append(t)
            self.X.append(x)
            self.Y.append(y)
            self.P.append(p)

            if self.isFixation(self.X, self.Y, LARGE_FIXATION_SIZE):
                self.times_queue = []
                self.X_queue = []
                self.Y_queue = []
                self.P_queue = []
            else:
                self.times_queue.append(self.times.pop())
                self.X_queue.append(self.X.pop())
                self.Y_queue.append(self.Y.pop())
                self.P_queue.append(self.P.pop())
                if len(self.times_queue) >= MINIMUM_FIXATION_COUNT:
                    # finishing counting because some continues values are outside of LARGE_FIXATION_SIZE.
                    self.is_counting_fixation = False

                    ft = self.begin
                    fx = np.mean(self.X)
                    fy = np.mean(self.Y)
                    fd = self.times[-1] - self.begin
                    p = np.mean(self.P)
                    lfx = self.last_fixation
                    if lfx:
                        delta_t = ft - (lfx[0] + lfx[3])
                        delta_x = fx - lfx[1]
                        delta_y = fy - lfx[2]
                        sl = math.sqrt(delta_x*delta_x + delta_y*delta_y)
                        sa = math.atan2(delta_y, delta_x)
                        ss = sl/delta_t
                        fixation_string = "%f,%f,%f,%f,%f,%f,%f,%f" % (ft, fx, fy, fd, sl, sa, ss, p)
                        self.stream("fixation", fixation_string)
                    self.last_fixation = [ft, fx, fy, fd]

        else:
            self.times_queue.append(t)
            self.X_queue.append(x)
            self.Y_queue.append(y)
            self.P_queue.append(p)

            if len(self.times_queue) > MINIMUM_FIXATION_COUNT:
                # Storing minimum counts as queue to reduce memory usage.
                self.times_queue = self.times_queue[-MINIMUM_FIXATION_COUNT:]
                self.X_queue = self.X_queue[-MINIMUM_FIXATION_COUNT:]
                self.Y_queue = self.Y_queue[-MINIMUM_FIXATION_COUNT:]
                self.P_queue = self.P_queue[-MINIMUM_FIXATION_COUNT:]
                if self.isFixation(self.X_queue, self.Y_queue, MINIMUM_FIXATION_SIZE):
                    # starting counting because some continues values are inside of MINIMUM_FIXATION_SIZE.
                    self.is_counting_fixation = True
                    self.begin = self.times_queue[0]
                    self.times = self.times_queue
                    self.X = self.X_queue
                    self.Y = self.Y_queue
                    self.P = self.P_queue

    def isFixation(self, X, Y, fixation_size):
        if max([max(X) - min(X), max(Y) - min(Y)]) < fixation_size:
            return True
        return False
