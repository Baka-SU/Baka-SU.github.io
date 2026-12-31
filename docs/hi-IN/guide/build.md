---
sidebar: { "label": "BakaSU कर्नेल बनाना", "order": 10, "group": "शुरुआत करें", "collapsed": true }
description: अपने कर्नेल में BakaSU को कैसे एकीकृत करें।
---

# BakaSU को कैसे एकीकृत करें {#introduction}

<!-- info -->

यह दस्तावेज़ [KernelSU आधिकारिक दस्तावेज़ीकरण](https://kernelsu.org) से अनुकूलित
है।

<!-- /info -->

BakaSU को GKI और नॉन-GKI कर्नेल में एकीकृत किया जा सकता है। यह वर्तमान में
<mark>**संस्करण 3.4**</mark> तक के कर्नेल का समर्थन करता है और सैद्धांतिक रूप से
पुराने संस्करणों का भी समर्थन कर सकता है।

नॉन-GKI कर्नेल के **विखंडन** के कारण, हमारे पास उन्हें बनाने का कोई सार्वभौमिक
तरीका नहीं है; इसलिए, हम नॉन-GKI boot.img प्रदान नहीं कर सकते। हालाँकि, आप स्वयं
BakaSU एकीकृत करके कर्नेल बना सकते हैं।

पहले, आपको कर्नेल स्रोत कोड से एक बूट करने योग्य कर्नेल बनाना आना चाहिए। यदि
कर्नेल ओपन-सोर्स नहीं है, तो आपके डिवाइस पर BakaSU चलाना कठिन है।

यदि आप एक बूट करने योग्य कर्नेल बना सकते हैं, तो आप इस गाइड का पालन करके अपने
कर्नेल में BakaSU जोड़ सकते हैं।

## अपना पहला कर्नेल बनाएँ {#build-first-kernel}

<!-- warning -->

यह अनुभाग केवल GKI डिवाइसों पर लागू होता है।

<!-- /warning -->

### कर्नेल स्रोत कोड सिंक करें {#sync-kernel-source}

```sh
repo init -u https://android.googlesource.com/kernel/manifest
mv <kernel_manifest.xml> .repo/manifests
repo init -m manifest.xml
repo sync
```

`<kernel_manifest.xml>` फ़ाइल एक मैनिफ़ेस्ट है जो किसी बिल्ड को विशिष्ट रूप से
पहचानता है, जिससे आप उसे पुनरुत्पादन योग्य बना सकते हैं। ऐसा करने के लिए, आपको
[GKI रिलीज़
बिल्ड](https://source.android.com/docs/core/architecture/kernel/gki-release-builds)
से मैनिफ़ेस्ट फ़ाइल डाउनलोड करनी होगी।

### बिल्ड शुरू करें {#start-building}

कृपया पहले [कर्नेल
बनाना](https://source.android.com/docs/setup/build/building-kernels) देखें।

उदाहरण के लिए, `aarch64` कर्नेल इमेज बनाने के लिए:

```sh
LTO=thin BUILD_CONFIG=common/build.config.gki.aarch64 build/build.sh
```

<mark>`LTO=thin` फ़्लैग जोड़ना न भूलें; अन्यथा, यदि आपके कंप्यूटर में 24 GB से
कम मेमोरी है तो बिल्ड विफल हो सकता है।</mark>

<!-- tip -->

Android 13 से शुरू होकर, कर्नेल `bazel` द्वारा बनाया जाता है:

```sh
tools/bazel build --config=fast //common:kernel_aarch64_dist
```

<!-- /tip -->

## BakaSU एकीकृत करके कर्नेल बनाएँ {#build-kernel-with-bakasu}

सबसे पहले, BakaSU को अपने कर्नेल स्रोत ट्री में जोड़ें:

```sh
curl -LSs "https://raw.githubusercontent.com/Baka-SU/BakaSU/main/kernel/setup.sh" | bash
```

BakaSU को अपने कर्नेल में एकीकृत करने के लिए निम्नलिखित में से **एक** हुक मोड
चुनें:

<!-- danger -->

तीनों हुक मोड परस्पर अनन्य हैं। एक से अधिक सक्षम न करें।

<!-- /danger -->

### हुक मोड {#hook-mode}

#### Tracepoint Syscall Redirect {#tracepoint-syscall-redirect}

यह BakaSU का डिफ़ॉल्ट हुक मोड है। अपस्ट्रीम KernelSU ने यह परिवर्तन [22 मार्च,
2026](https://github.com/tiann/KernelSU/commit/225ffbbf6bd48e22c6b232a31e705a538664eade)
को पेश किया और [v3.2.0](https://github.com/tiann/KernelSU/releases/tag/v3.2.0)
से इसे डिफ़ॉल्ट रूप से उपयोग कर रहा है। यह सिस्टम कॉल को रीडायरेक्ट करने के लिए
GKI ट्रेसपॉइंट का उपयोग करता है, इसलिए आपको कर्नेल स्रोत में मैन्युअल रूप से हुक
डालने की आवश्यकता नहीं है।

यह मोड केवल `arm64-v8a` या `x86_64` पर **Linux 5.10 या उसके बाद के GKI 2.0
कर्नेल** के साथ संगत होने की गारंटी देता है। केवल कर्नेल संस्करण पर्याप्त नहीं
है। नॉन-GKI, GKI 1.0, या 32-बिट ARM कर्नेल के लिए, नीचे वर्णित मैनुअल हुक का
उपयोग करें।

अपने डिवाइस के `defconfig` में ये विकल्प सक्षम करें:

```ini
CONFIG_KSU=y
CONFIG_KSU_TRACEPOINT_HOOK=y
```

#### मैनुअल हुक {#manual-hook}

अपने डिवाइस के `defconfig` में ये विकल्प सक्षम करें:

```ini
CONFIG_KSU=y
CONFIG_KSU_MANUAL_HOOK=y
```

फिर अपने कर्नेल में [BakaSU के हुक](manual-integrate.md) जोड़ें और उसे पुनः
बिल्ड करें।

#### SUSFS {#susfs}

<!-- warning -->

SUSFS अब नॉन-GKI कर्नेल के लिए **समर्थित नहीं है**। यदि आप नॉन-GKI कर्नेल पर
SUSFS उपयोग करना चाहते हैं, तो `gki-android12-5.10` ब्रांच से पैच मैन्युअल रूप
से बैकपोर्ट करें।

<!-- /warning -->

<!-- danger -->

BakaSU के कर्नेल कोड का SUSFS भाग **SUSFS रिपॉज़िटरी से अपडेट किया जाता है**।
यदि आपको बिल्ड त्रुटियाँ या बूट समस्याएँ आती हैं, तो कृपया पहले SUSFS रिपॉज़िटरी
का अपडेट लॉग जाँचें।

यदि आपको निश्चित है कि BakaSU का SUSFS कर्नेल कोड अपडेट नहीं हुआ है, तो कृपया यह
समस्या BakaSU को रिपोर्ट करें।

<!-- /danger -->

अपने डिवाइस के `defconfig` में ये विकल्प सक्षम करें:

```ini
CONFIG_KSU=y
CONFIG_KSU_SUSFS=y
```

फिर, [SUSFS रिपॉज़िटरी](https://gitlab.com/simonpunk/susfs4ksu) में अपने कर्नेल
संस्करण से मेल खाने वाली ब्रांच चुनें और निर्देशानुसार **कर्नेल-पक्षीय पैच**
लागू करें; परिवर्तन करने के बाद, कर्नेल को पुनः बिल्ड करें।
