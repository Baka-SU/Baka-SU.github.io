---
sidebar: { group: "KernelSU से अंतर", order: 8 }
description: BakaSU और KernelSU की तुलना करें, जिसमें मैनेजर समर्थन, कर्नेल संगतता, आर्किटेक्चर, SUSFS और Wear OS शामिल हैं।
---

# सारांश

## समानताएँ {#common}

- BakaSU, [KernelSU](https://github.com/tiann/KernelSU) पर आधारित है और
  अपस्ट्रीम अपडेट का अनुसरण करता है।
- BakaSU का लक्ष्य कर्नेल संस्करणों के आर-पार KernelSU के व्यवहार से मेल खाना
  है, जिसमें SELinux नीति डेटाबेस की प्रतिलिपि बनाने का तरीका भी शामिल है।
- BakaSU कर्नेल और यूज़रस्पेस के बीच के इंटरफ़ेस (UAPI) को स्थिर और KernelSU के
  समान रखता है।

## अंतर {#difference}

BakaSU, KernelSU में निम्नलिखित सुविधाएँ जोड़ता है:

- **[कई मैनेजर](/difference-with-kernelsu/manager-management/)**: डिफ़ॉल्ट रूप
  से, आप किसी भी ऐप को अनइंस्टॉल किए बिना BakaSU Manager को आधिकारिक KernelSU
  Manager या KOWSU Manager के साथ उपयोग कर सकते हैं।
- **कॉन्फ़िगर करने योग्य मैनेजर हस्ताक्षर**: मल्टी-मैनेजर समर्थन सक्षम होने पर,
  आप BakaSU Manager में एक अतिरिक्त विश्वसनीय मैनेजर हस्ताक्षर सहेज सकते हैं। यह
  सेटिंग रीबूट के बाद भी बनी रहती है।
- **पुराने कर्नेल के लिए समर्थन**: BakaSU Linux कर्नेल 3.4 से लेकर नवीनतम
  मेनलाइन रिलीज़ तक का समर्थन करता है। पुराने डिवाइसों पर, आपको [स्वयं BakaSU को
  एकीकृत करना और कर्नेल बनाना](/guide/build/) होगा।
- **कई आर्किटेक्चर**: BakaSU ARM32, ARM64, x86-64 और 64-बिट RISC-V का समर्थन
  करता है। प्रत्येक हुक मोड की अपनी [कर्नेल और आर्किटेक्चर
  आवश्यकताएँ](/guide/build/#tracepoint-syscall-redirect) होती हैं।
- **[अंतर्निहित SUSFS समर्थन](/difference-with-kernelsu/susfs/)**: BakaSU
  Manager उन कर्नेल के लिए एक समर्पित सेटिंग्स पेज प्रदान करता है जिनमें SUSFS
  समर्थन है। `ksud` इन सेटिंग्स को लागू करता है।
- **मैनेजर इंटरफ़ेस और Wear OS समर्थन**: BakaSU Manager Material 3 Expressive का
  उपयोग करता है और Wear OS के लिए एक अलग इंटरफ़ेस रखता है। संगत घड़ियों पर, आप
  Tracepoint Syscall Redirect के साथ LKM मोड का भी उपयोग कर सकते हैं।
- **मॉड्यूल WebUI**: BakaSU घड़ी लेआउट, पेज स्केलिंग और रोटरी इनपुट के लिए [Wear
  OS API](/difference-with-kernelsu/webui/) जोड़ता है।
