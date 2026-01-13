#!/bin/bash

# 检查参数个数
if [ -z "$1" ]; then
    echo "Usage: rope <package-name>"
    echo "Example: rope react"
    echo "Example: rope react@16.8.6"
    exit 1
fi

PUBLIC_REGISTRY_URL=https://registry.npmjs.org
# 发现taobao源info出来的内容会不同，会根据安全漏洞情况修改tgz地址，导致下载的版本号不对
# PUBLIC_REGISTRY_URL=https://repos.saybot.net/repository/alo7npm
# PUBLIC_REGISTRY_URL=$(npm config get registry)

# 获取包信息
PACKAGE_INFO=$(npm info $1 --registry=$PUBLIC_REGISTRY_URL)
echo PACKAGE_INFO $PACKAGE_INFO
echo "===================="

# 提取下载地址
DOWNLOAD_URL=$(echo "$PACKAGE_INFO" | awk -F 'tarball: ' '{print $2}')
echo DOWNLOAD_URL $DOWNLOAD_URL
echo "===================="

# 替换为私有仓库地址

echo PUBLIC_REGISTRY_URL $PUBLIC_REGISTRY_URL
PRIVATE_REGISTRY_URL="https://repos.saybot.net/repository/alo7npm"
echo PRIVATE_REGISTRY_URL $PRIVATE_REGISTRY_URL
echo "===================="

PRIVATE_DOWNLOAD_URL=${DOWNLOAD_URL/$PUBLIC_REGISTRY_URL/$PRIVATE_REGISTRY_URL}
echo PRIVATE_DOWNLOAD_URL $PRIVATE_DOWNLOAD_URL
echo "===================="

# 触发私有仓库下载
open $PRIVATE_DOWNLOAD_URL
