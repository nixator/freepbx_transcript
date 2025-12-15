#!/bin/bash

# FreePBX Post Recording Script for CallInsight
# Usage: This script receives arguments from FreePBX
# Standard FreePBX arguments: ^{YEAR} ^{MONTH} ^{DAY} ^{TIMESTRP} ^{FROMEXTEN} ^{CALLFILENAME} ^{UNIQUEID} ^{ARG3}

YEAR=$1
MONTH=$2
DAY=$3
TIMESTAMP=$4
FROM_EXTEN=$5 # Caller or Extension
CALLFILENAME=$6 # Full path usually? Or just filename.
UNIQUEID=$7
# Check FreePBX documentation for exact arg order, this is a common pattern but varies by version

# CONFIGURATION
API_URL="http://YOUR_UBUNTU_SERVER_IP:8000/api/calls/upload"
LOG_FILE="/var/log/asterisk/callinsight_upload.log"

# Getting Metadata (FreePBX passes variables)
# We might need to parse variables passed in MIXMON_POST env var if available, or just args.
# Let's assume passed as args for now.

# Ensure we have a file
RECORDING_PATH="/var/spool/asterisk/monitor/$YEAR/$MONTH/$DAY/$CALLFILENAME.wav"
# If FreePBX passes full path in $CALLFILENAME, adjust accordingly.

echo "[$(date)] Processing $UNIQUEID - $RECORDING_PATH" >> $LOG_FILE

if [ ! -f "$RECORDING_PATH" ]; then
    echo "  ERROR: File not found at $RECORDING_PATH" >> $LOG_FILE
    # Try just filename if path construction failed
    if [ -f "$CALLFILENAME" ]; then
        RECORDING_PATH="$CALLFILENAME"
        echo "  Found at direct path $RECORDING_PATH" >> $LOG_FILE
    else
        exit 1
    fi
fi

# Upload to CallInsight
# We send Caller/Callee. To get Callee accurately might need more args or CDR lookup.
# For simplicity, we send what we have.

response=$(curl -s -w "%{http_code}" -F "file=@$RECORDING_PATH" \
     -F "uniqueid=$UNIQUEID" \
     -F "caller=$FROM_EXTEN" \
     -F "callee=Unknown" \
     "$API_URL")

http_code=${response: -3}

if [ "$http_code" == "200" ]; then
    echo "  SUCCESS: Uploaded $UNIQUEID" >> $LOG_FILE
else
    echo "  FAILED: Upload failed with code $http_code" >> $LOG_FILE
fi
