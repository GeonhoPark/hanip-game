#!/bin/sh
# 카트 로비 시안을 열 수 있게 한 폴더에 모은다: sh tests/mock/kartlobby/stage.sh <폴더>
set -e;cd "$(dirname "$0")";R=../../..;mkdir -p "$1/js" "$1/vendor" "$1/art" "$1/games/kart";cp index.html lobby.js rides.js "$1/";[ -f picnic.webp ]&&cp *.webp "$1/art/";cp $R/js/chars.js $R/js/prefs.js $R/js/dress.js $R/js/look.js "$1/js/";cp $R/games/kart/cars.js $R/games/kart/clay.js $R/games/kart/props.js $R/games/kart/track.js "$1/games/kart/";cp $R/vendor/three.module.min.js "$1/vendor/";for i in tofu mandu shrimp pancake kimbap tok pang chef fridge;do cp $R/art/f_$i.webp "$1/art/";done
