---
description: "अपने डिवाइस के लिए सही BakaSU Manager APK चुनें, LKM और AnyKernel3 इंस्टॉलेशन विधियों की तुलना करें, और जानें कि boot.img को मैन्युअल रूप से कैसे पैच करें।"
sidebar: { "label": "इंस्टॉल करें", "order": 0, "group": "शुरुआत करें", "collapsed": false }
---

# BakaSU इंस्टॉल करना {#install}

<!-- tip -->

हम मानते हैं कि आपके पास पहले से बुनियादी फ़र्मवेयर फ़्लैशिंग कौशल और ब्रिक होने
पर रिकवरी का ज्ञान है, इसलिए दस्तावेज़ीकरण का यह अनुभाग बहुत विस्तृत नहीं होगा।

<!-- /tip -->

## Manager प्राप्त करें {#Get-manager}

नवीनतम Release Manager संस्करण: [![Latest
release](https://img.shields.io/github/v/release/Baka-SU/BakaSU?label=Release&logo=github)](https://github.com/Baka-SU/BakaSU/releases/latest)

<!-- tip -->

इसके अलावा, आप वर्तमान में विकासाधीन मैनेजर
[`nightly.link`](https://nightly.link/Baka-SU/BakaSU/workflows/build-manager/main/Manager-release.zip)
या
[`GitHub Action`](https://github.com/BakaSU/BakaSU/actions/workflows/build-manager.yml?query=branch:main)
के माध्यम से प्राप्त कर सकते हैं।

(Nightly.link आपको GitHub खाते में लॉग इन किए बिना फ़ाइलें डाउनलोड करने देता
है।)

<!-- /tip -->

<!-- warning -->

**main** ब्रांच को छोड़कर, अन्य सभी ब्रांच परीक्षण ब्रांच हैं। जब तक अनुरोध न
किया जाए, कृपया इन ब्रांच के साथ काम करते समय कोई फ़ीडबैक न दें।

<!-- /warning -->

### Manager फ़ाइलें {#manager-files}

अब BakaSU रिलीज़ आर्टिफ़ैक्ट्स के फ़ाइल नाम पर कुछ नोट्स इस प्रकार हैं:

- **अधिकांश डिवाइसों** के लिए `arm64` (`wear` के बिना) अनुशंसित है।
- `-wear` पहनने योग्य डिवाइसों (Wear OS) के लिए मैनेजर है। गैर-पहनने योग्य
  डिवाइसों के लिए `-wear` संस्करण का उपयोग न करें।
- `universal` एक सार्वभौमिक APK है जो सभी समर्थित आर्किटेक्चर के साथ संगत है।
  हालाँकि, इसकी फ़ाइल का आकार आर्किटेक्चर-विशिष्ट बिल्ड की तुलना में काफ़ी बड़ा
  होता है, इसलिए अपने डिवाइस के आर्किटेक्चर से मेल खाने वाला APK डाउनलोड करना
  अनुशंसित है।

## इंस्टॉल करें {#Installation}

BakaSU निम्नलिखित दो इंस्टॉलेशन विधियाँ प्रदान करता है:

### LKM इंस्टॉलेशन {#LKM}

<!-- tip -->

यह भाग [इस पेज](./install/gki.md#lkm) पर स्थानांतरित कर दिया गया है।

<!-- /tip -->

### GKI2/GKI1/नॉन-GKI कर्नेल (AnyKernel3) इंस्टॉलेशन {#builtin}

हालाँकि BakaSU Manager में अंतर्निहित `AnyKernel3` इंस्टॉलेशन विधि है, लेकिन यदि
Manager के पास ROOT पहुँच **नहीं** है तो यह विकल्प प्रदर्शित नहीं होगा। इसे
सक्षम करने के लिए आपको निम्नलिखित चरण करने पड़ सकते हैं

1. रूट प्रदान करने के लिए LKM इंस्टॉलेशन के बाद AnyKernel3 फ़्लैश करें।

2. boot.img को मैन्युअल रूप से पैच करने के लिए `magiskboot` का उपयोग करना।

#### boot.img को मैन्युअल रूप से पैच करें {#manual-patch-boot}

<!-- info title -->

नोट

यह भाग [KernelSU आधिकारिक दस्तावेज़ीकरण](https://kernelsu.org) से लिया गया है

<!-- /info -->

1. [magiskboot](https://github.com/topjohnwu/Magisk/releases)
2. [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)

`magiskboot` का आधिकारिक बिल्ड केवल Android डिवाइसों पर चल सकता है, यदि आप इसे
PC पर चलाना चाहते हैं, तो आप दूसरा विकल्प आज़मा सकते हैं।

##### तैयारी

1. अपने डिवाइस की स्टॉक `boot.img` प्राप्त करें। आप इसे अपने डिवाइस निर्माता से
   प्राप्त कर सकते हैं। आपको
   [payload-dumper-go](https://github.com/ssut/payload-dumper-go) की आवश्यकता हो
   सकती है।
2. AnyKernel3 पैकेज अनपैक करें और `Image` फ़ाइल प्राप्त करें, जो KernelSU की
   कर्नेल फ़ाइल है।

##### Android डिवाइसों पर magiskboot का उपयोग करना {#using-magiskboot-on-Android-devices}

1. [GitHub Releases](https://github.com/topjohnwu/Magisk/releases) से नवीनतम
   Magisk डाउनलोड करें।
2. `Magisk-*(version).apk` का नाम बदलकर `Magisk-*.zip` करें और उसे अनज़िप करें।
3. ADB द्वारा `Magisk-*/lib/arm64-v8a/libmagiskboot.so` को अपने डिवाइस पर पुश
   करें:
   `adb push Magisk-*/lib/arm64-v8a/libmagiskboot.so /data/local/tmp/magiskboot`
4. स्टॉक boot.img और AnyKernel3 में मौजूद Image को अपने डिवाइस पर पुश करें।
5. ADB शेल में प्रवेश करें और `cd /data/local/tmp/` डायरेक्टरी में जाएँ, फिर
   `chmod +x magiskboot` चलाएँ
6. ADB शेल में प्रवेश करें और `cd /data/local/tmp/` डायरेक्टरी में जाएँ,
   `./magiskboot unpack boot.img` चलाकर `boot.img` को अनपैक करें, आपको एक
   `kernel` फ़ाइल मिलेगी, यही आपका स्टॉक कर्नेल है।
7. कमांड चलाकर `kernel` को `Image` से बदलें: `mv -f Image kernel`।
8. बूट इमेज को रीपैक करने के लिए `./magiskboot repack boot.img` चलाएँ, आपको एक
   `new-boot.img` फ़ाइल मिलेगी, इस फ़ाइल को fastboot द्वारा डिवाइस पर फ़्लैश
   करें।

##### Windows/macOS/Linux PC पर magiskboot का उपयोग करना {#using-magiskboot-on-PC}

1. [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)
   से अपने OS के लिए संबंधित `magiskboot` बाइनरी डाउनलोड करें।
2. अपने PC में स्टॉक `boot.img` और `Image` तैयार करें।
3. `chmod +x magiskboot` चलाएँ।
4. संबंधित डायरेक्टरी में जाएँ, `./magiskboot unpack boot.img` चलाकर `boot.img`
   को अनपैक करें, आपको एक `kernel` फ़ाइल मिलेगी, यही आपका स्टॉक कर्नेल है।
5. कमांड चलाकर `kernel` को `Image` से बदलें: `mv -f Image kernel`।
6. बूट इमेज को रीपैक करने के लिए `./magiskboot repack boot.img` चलाएँ, आपको एक
   `new-boot.img` फ़ाइल मिलेगी, इस फ़ाइल को fastboot द्वारा डिवाइस पर फ़्लैश
   करें।

<!-- info -->

आधिकारिक `magiskboot` `Linux` वातावरण में सामान्य रूप से चल सकता है, यदि आप
Linux उपयोगकर्ता हैं, तो आप आधिकारिक बिल्ड का उपयोग कर सकते हैं।

<!-- /info -->
