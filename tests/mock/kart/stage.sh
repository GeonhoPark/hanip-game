#!/bin/sh
# 시안을 열 수 있게 한 폴더에 모은다: sh tests/mock/kart/stage.sh <폴더>
set -e;cd "$(dirname "$0")";R=../../..;mkdir -p "$1/js" "$1/vendor" "$1/art";cp index.html kart.js "$1/";cp $R/js/chars.js $R/js/prefs.js $R/js/dress.js "$1/js/";cp $R/vendor/three.module.min.js "$1/vendor/";for i in tofu mandu shrimp pancake kimbap tok;do cp $R/art/f_$i.webp "$1/art/";done
