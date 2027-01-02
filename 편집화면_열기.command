#!/bin/bash
cd "$(dirname "$0")" || exit 1
P=$(ls -t .작업/*/plan.json 2>/dev/null | head -1)
if [ -z "$P" ]; then
  echo "작업 폴더(.작업/영상이름/plan.json)가 아직 없어요. Claude에게 먼저 영상에 자막을 달아 달라고 말하세요."
  read -n 1 -s -r -p "아무 키나 누르면 닫혀요"
  exit 1
fi
echo "편집할 작업: $P"
cd "$(dirname "$P")" && node ../../.kit/vk/vk.mjs studio
