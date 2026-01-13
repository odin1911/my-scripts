#!/bin/bash

ffmpeg -i $1 -c:v libx264 -c:a copy  output.h264.mp4