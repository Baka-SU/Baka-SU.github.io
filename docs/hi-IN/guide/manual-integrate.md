---
description: "Linux कर्नेल में BakaSU एकीकृत करने के लिए आवश्यक और वैकल्पिक हुक खोजें, प्रत्येक स्रोत फ़ाइल के लिए पैच उदाहरणों के साथ।"
sidebar: { "label": "मैनुअल हुक", "order": 0, "group": "शुरुआत करें", "parent": "/guide/build" }
cbf: [4]
---

# मैनुअल एकीकरण संदर्भ {#hooks}

## मैनुअल हुक

<!-- danger title -->

सूचना

BakaSU यहाँ प्रत्येक हुक की जाँच करेगा, और यदि कोई भी अनुपलब्ध है, तो यह
**कंपाइलेशन को विफल कर देगा**।

<!-- /danger -->

### stat हुक <Badge type="danger" text="Required"/> {#stat-hook}

<!-- code-group -->

```diff [stat.c]
--- a/fs/stat.c
+++ b/fs/stat.c
@@ -353,6 +353,17 @@ SYSCALL_DEFINE2(newlstat, const char __user *, filename,
 	return cp_new_stat(&amp;stat, statbuf);
 }

+#ifdef CONFIG_KSU_MANUAL_HOOK
+__attribute__((hot))
+extern int ksu_handle_stat(int *dfd, const char __user **filename_user,
+				int *flags);
+
+extern void ksu_handle_newfstat_ret(unsigned int *fd, struct stat __user **statbuf_ptr);
+#if defined(__ARCH_WANT_STAT64) || defined(__ARCH_WANT_COMPAT_STAT64)
+extern void ksu_handle_fstat64_ret(unsigned long *fd, struct stat64 __user **statbuf_ptr); // optional
+#endif
+#endif
+
 #if !defined(__ARCH_WANT_STAT64) || defined(__ARCH_WANT_SYS_NEWFSTATAT)
 SYSCALL_DEFINE4(newfstatat, int, dfd, const char __user *, filename,
 		struct stat __user *, statbuf, int, flag)
@@ -360,6 +371,10 @@ SYSCALL_DEFINE4(newfstatat, int, dfd, const char __user *, filename,
 	struct kstat stat;
 	int error;

+#ifdef CONFIG_KSU_MANUAL_HOOK
+	ksu_handle_stat(&amp;dfd, &amp;filename, &amp;flag);
+#endif
+
 	error = vfs_fstatat(dfd, filename, &amp;stat, flag);
 	if (error)
 		return error;
@@ -375,6 +390,10 @@ SYSCALL_DEFINE2(newfstat, unsigned int, fd, struct stat __user *, statbuf)
 	if (!error)
 		error = cp_new_stat(&amp;stat, statbuf);

+#ifdef CONFIG_KSU_MANUAL_HOOK
+	ksu_handle_newfstat_ret(&amp;fd, &amp;statbuf);
+#endif
+
 	return error;
 }

@@ -501,6 +520,10 @@ SYSCALL_DEFINE2(fstat64, unsigned long, fd, struct stat64 __user *, statbuf)
 	if (!error)
 		error = cp_new_stat64(&amp;stat, statbuf);

+#ifdef CONFIG_KSU_MANUAL_HOOK // for 32-bit
+	ksu_handle_fstat64_ret(&amp;fd, &amp;statbuf);
+#endif
+
 	return error;
 }

@@ -510,6 +533,10 @@ SYSCALL_DEFINE4(fstatat64, int, dfd, const char __user *, filename,
 	struct kstat stat;
 	int error;

+#ifdef CONFIG_KSU_MANUAL_HOOK // 32-bit su
+	ksu_handle_stat(&amp;dfd, &amp;filename, &amp;flag);
+#endif
+
 	error = vfs_fstatat(dfd, filename, &amp;stat, flag);
 	if (error)
 		return error;
```

<!-- /code-group -->

इस भाग में, आपको `newfstatat` और `newfstat` को `fs/stat.c` में खोजकर उन्हें हुक
करना चाहिए। 32-बिट su के लिए, आपको रिटर्न मान के लिए `fstatat64` और `fstat64` को
भी हुक करना होगा।

### execve हुक <Badge type="danger" text="Required"/> {#execve-hooks}

execve का हुक स्थान कर्नेल संस्करणों के अनुसार बदलता है। वह पैच चुनें जो
`fs/exec.c` में वास्तव में मौजूद फ़ंक्शन और स्रोत संरचना से मेल खाता हो। तीनों
फ़ंक्शन एक ही हुक पैटर्न का उपयोग करते हैं: exec शुरू होने से पहले pre-hook कॉल
करें, और लौटने से पहले मिलता-जुलता post-hook कॉल करें।

<!-- code-group -->

```diff [do_execve_common (≤ 3.13)]
diff --git a/fs/exec.c b/fs/exec.c
index 91d238f..e419562 100644
--- a/fs/exec.c
+++ b/fs/exec.c
@@ -1487,6 +1487,15 @@ int search_binary_handler(struct linux_binprm *bprm,struct pt_regs *regs)

 EXPORT_SYMBOL(search_binary_handler);

+#ifdef CONFIG_KSU_MANUAL_HOOK
+__attribute__((hot))
+extern int ksu_handle_execve_common(int *fd, const char **filename,
+				void *argv, void *envp, int *flags);
+__attribute__((hot))
+extern int ksu_handle_post_execve_common(int *fd, const char **filename,
+				void *argv, void *envp, int *flags, int *retval);
+#endif
+
 /*
  * sys_execve() executes a new program.
  */
@@ -1502,6 +1511,10 @@ static int do_execve_common(const char *filename,
 	int retval;
 	const struct cred *cred = current_cred();

+#ifdef CONFIG_KSU_MANUAL_HOOK
+	ksu_handle_execve_common((int *)AT_FDCWD, &amp;filename, &amp;argv, &amp;envp, 0);
+#endif
+
 	/*
 	 * We move the actual failure in case of RLIMIT_NPROC excess from
 	 * set*uid() to execve() because too many poorly written programs
@@ -1588,7 +1601,7 @@ static int do_execve_common(const char *filename,
 	free_bprm(bprm);
 	if (displaced)
 		put_files_struct(displaced);
-	return retval;
+	goto out_ret;

 out:
 	if (bprm-&gt;mm) {
@@ -1614,6 +1627,9 @@ out_files:
 	if (displaced)
 		reset_files_struct(displaced);
 out_ret:
+#ifdef CONFIG_KSU_MANUAL_HOOK
+	ksu_handle_post_execve_common((int *)AT_FDCWD, &amp;filename, &amp;argv, &amp;envp, 0, &amp;retval);
+#endif
 	return retval;
 }
```

```diff [__do_execve_file (4.18 – 5.8)]
diff --git a/fs/exec.c b/fs/exec.c
index fb9430f..df747b1 100644
--- a/fs/exec.c
+++ b/fs/exec.c
@@ -1725,6 +1725,15 @@ static int exec_binprm(struct linux_binprm *bprm)
 	return ret;
 }

+#ifdef CONFIG_KSU_MANUAL_HOOK
+__attribute__((hot))
+extern int ksu_handle_execveat(int *fd, struct filename **filename_ptr,
+				void *argv, void *envp, int *flags);
+__attribute__((hot))
+extern int ksu_handle_post_execveat(int *fd, struct filename **filename_ptr,
+				void *argv, void *envp, int *flags, int *retval);
+#endif
+
 /*
  * sys_execve() executes a new program.
  */
@@ -1741,6 +1750,11 @@ static int __do_execve_file(int fd, struct filename *filename,
 	if (IS_ERR(filename))
 		return PTR_ERR(filename);

+#ifdef CONFIG_KSU_MANUAL_HOOK
+	if (filename)
+		ksu_handle_execveat(&amp;fd, &amp;filename, &amp;argv, &amp;envp, &amp;flags);
+#endif
+
 	/*
 	 * We move the actual failure in case of RLIMIT_NPROC excess from
 	 * set*uid() to execve() because too many poorly written programs
@@ -1866,11 +1880,9 @@ static int __do_execve_file(int fd, struct filename *filename,
 	task_numa_free(current, false);
 	free_bprm(bprm);
 	kfree(pathbuf);
-	if (filename)
-		putname(filename);
 	if (displaced)
 		put_files_struct(displaced);
-	return retval;
+	goto out_ret;

 out:
 	if (bprm-&gt;mm) {
@@ -1890,6 +1902,10 @@ out_files:
 	if (displaced)
 		reset_files_struct(displaced);
 out_ret:
+#ifdef CONFIG_KSU_MANUAL_HOOK
+	if (filename)
+		ksu_handle_post_execveat(&amp;fd, &amp;filename, &amp;argv, &amp;envp, &amp;flags, &amp;retval);
+#endif
 	if (filename)
 		putname(filename);
 	return retval;
```

```diff [do_execveat_common (5.9 – 6.19)]
diff --git a/fs/exec.c b/fs/exec.c
index 3f30113..85274e7 100644
--- a/fs/exec.c
+++ b/fs/exec.c
@@ -1807,6 +1807,15 @@ out:
 	return retval;
 }

+#ifdef CONFIG_KSU_MANUAL_HOOK
+__attribute__((hot))
+extern int ksu_handle_execveat(int *fd, struct filename **filename_ptr,
+				void *argv, void *envp, int *flags);
+__attribute__((hot))
+extern int ksu_handle_post_execveat(int *fd, struct filename **filename_ptr,
+				void *argv, void *envp, int *flags, int *retval);
+#endif
+
 static int do_execveat_common(int fd, struct filename *filename,
 			      struct user_arg_ptr argv,
 			      struct user_arg_ptr envp,
@@ -1818,6 +1827,10 @@ static int do_execveat_common(int fd, struct filename *filename,
 	if (IS_ERR(filename))
 		return PTR_ERR(filename);

+#ifdef CONFIG_KSU_MANUAL_HOOK
+	ksu_handle_execveat(&amp;fd, &amp;filename, &amp;argv, &amp;envp, &amp;flags);
+#endif
+
 	/*
 	 * We move the actual failure in case of RLIMIT_NPROC excess from
 	 * set*uid() to execve() because too many poorly written programs
@@ -1888,6 +1901,9 @@ out_free:
 	free_bprm(bprm);

 out_ret:
+#ifdef CONFIG_KSU_MANUAL_HOOK
+	ksu_handle_post_execveat(&amp;fd, &amp;filename, &amp;argv, &amp;envp, &amp;flags, &amp;retval);
+#endif
 	putname(filename);
 	return retval;
 }
```

```diff [do_execveat_common (7.0+)]
diff --git a/fs/exec.c b/fs/exec.c
index 9ea3a77..8d172be 100644
--- a/fs/exec.c
+++ b/fs/exec.c
@@ -1775,6 +1775,15 @@ out:
 	return retval;
 }

+#ifdef CONFIG_KSU_MANUAL_HOOK
+__attribute__((hot))
+extern int ksu_handle_execveat(int *fd, struct filename **filename_ptr,
+				void *argv, void *envp, int *flags);
+__attribute__((hot))
+extern int ksu_handle_post_execveat(int *fd, struct filename **filename_ptr,
+				void *argv, void *envp, int *flags, int *retval);
+#endif
+
 static int do_execveat_common(int fd, struct filename *filename,
 			      struct user_arg_ptr argv,
 			      struct user_arg_ptr envp,
@@ -1796,36 +1805,42 @@ static int do_execveat_common(int fd, struct filename *filename,
 	 * further execve() calls fail. */
 	current-&gt;flags &amp;= ~PF_NPROC_EXCEEDED;

+#ifdef CONFIG_KSU_MANUAL_HOOK
+	ksu_handle_execveat(&amp;fd, &amp;filename, &amp;argv, &amp;envp, &amp;flags);
+#endif
+
 	CLASS(bprm, bprm)(fd, filename, flags);
-	if (IS_ERR(bprm))
-		return PTR_ERR(bprm);
+	if (IS_ERR(bprm)) {
+		retval = PTR_ERR(bprm);
+		goto out_ret;
+	}

 	retval = count(argv, MAX_ARG_STRINGS);
 	if (retval &lt; 0)
-		return retval;
+		goto out_ret;
 	bprm-&gt;argc = retval;

 	retval = count(envp, MAX_ARG_STRINGS);
 	if (retval &lt; 0)
-		return retval;
+		goto out_ret;
 	bprm-&gt;envc = retval;

 	retval = bprm_stack_limits(bprm);
 	if (retval &lt; 0)
-		return retval;
+		goto out_ret;

 	retval = copy_string_kernel(bprm-&gt;filename, bprm);
 	if (retval &lt; 0)
-		return retval;
+		goto out_ret;
 	bprm-&gt;exec = bprm-&gt;p;

 	retval = copy_strings(bprm-&gt;envc, envp, bprm);
 	if (retval &lt; 0)
-		return retval;
+		goto out_ret;

 	retval = copy_strings(bprm-&gt;argc, argv, bprm);
 	if (retval &lt; 0)
-		return retval;
+		goto out_ret;

 	/*
 	 * When argv is empty, add an empty string ("") as argv[0] to
@@ -1836,14 +1851,19 @@ static int do_execveat_common(int fd, struct filename *filename,
 	if (bprm-&gt;argc == 0) {
 		retval = copy_string_kernel("", bprm);
 		if (retval &lt; 0)
-			return retval;
+			goto out_ret;
 		bprm-&gt;argc = 1;

 		pr_warn_once("process '%s' launched '%s' with NULL argv: empty string added\n",
 			     current-&gt;comm, bprm-&gt;filename);
 	}

-	return bprm_execve(bprm);
+	retval = bprm_execve(bprm);
+out_ret:
+#ifdef CONFIG_KSU_MANUAL_HOOK
+	ksu_handle_post_execveat(&amp;fd, &amp;filename, &amp;argv, &amp;envp, &amp;flags, &amp;retval);
+#endif
+	return retval;
 }

 int kernel_execve(const char *kernel_filename,
```

<!-- /code-group -->

- `do_execve_common` (≤ 3.13): `const char *filename` लेता है;
  `ksu_handle_execve_common` और `ksu_handle_post_execve_common` का उपयोग करें।
- `__do_execve_file` (4.18 – 5.8): इस श्रेणी में exec करने वाला फ़ंक्शन।
  `do_execveat_common` केवल एक पतला रैपर है जो इसे कॉल करता है, इसलिए दोनों को
  हुक न करें।
- `do_execveat_common` (5.9 – 6.19): `bprm_execve()` और `alloc_bprm()` का उपयोग
  करता है; मिलता-जुलता पैच उपयोग करें।
- `do_execveat_common` (7.0+): `CLASS(bprm, bprm)` क्लीनअप का उपयोग करता है। पैच
  शेष `return` कथनों को `goto out_ret` में बदलता है ताकि post-hook प्रत्येक
  रिटर्न पथ पर चले।
- संक्रमणकालीन संस्करण: 3.14 – 3.18 में `do_execve_common` `struct filename *`
  लेता है, और 3.19 – 4.17 में `do_execveat_common` अभी भी सीधा कार्यान्वयन है।
  दोनों संरचनात्मक रूप से `__do_execve_file` के करीब हैं (`file` पैरामीटर के
  बिना); `ksu_handle_execveat` और `ksu_handle_post_execveat` का उपयोग करें और
  `__do_execve_file` पैच को फ़ंक्शन हस्ताक्षर के अनुसार अनुकूलित करें।

### faccessat हुक <Badge type="danger" text="Required"/> {#faccessat-hook}

इस हुक के लिए, विभिन्न कर्नेल संस्करण असंगत हैं, इसलिए इसे यहाँ अलग से समझाया
गया है

<!-- code-group -->

```diff [4.19+]
--- a/fs/open.c
+++ b/fs/open.c
@@ -450,8 +450,16 @@ long do_faccessat(int dfd, const char __user *filename, int mode)
 	return res;
 }

+#ifdef CONFIG_KSU_MANUAL_HOOK
+__attribute__((hot))
+extern int ksu_handle_faccessat(int *dfd, const char __user **filename_user,
+				int *mode, int *flags);
+#endif
+
 SYSCALL_DEFINE3(faccessat, int, dfd, const char __user *, filename, int, mode)
 {
+#ifdef CONFIG_KSU_MANUAL_HOOK
+	ksu_handle_faccessat(&dfd, &filename, &mode, NULL);
+#endif
 	return do_faccessat(dfd, filename, mode);
 }
```

```diff [4.19-]
--- a/fs/open.c
+++ b/fs/open.c
@@ -354,6 +354,11 @@ SYSCALL_DEFINE4(fallocate, int, fd, int, mode, loff_t, offset, loff_t, len)
 	return error;
 }

+#ifdef CONFIG_KSU_MANUAL_HOOK
+__attribute__((hot))
+extern int ksu_handle_faccessat(int *dfd, const char __user **filename_user,
+				int *mode, int *flags);
+#endif
+
 /*
  * access() needs to use the real uid/gid, not the effective uid/gid.
  * We do this by temporarily clearing all FS-related capabilities and
@@ -369,6 +374,10 @@ SYSCALL_DEFINE3(faccessat, int, dfd, const char __user *, filename, int, mode)
 	int res;
 	unsigned int lookup_flags = LOOKUP_FOLLOW;

+#ifdef CONFIG_KSU_MANUAL_HOOK
+	ksu_handle_faccessat(&dfd, &filename, &mode, NULL);
+#endif
+
 	if (mode & ~S_IRWXO)	/* where's F_OK, X_OK, W_OK, R_OK? */
 		return -EINVAL;
```

<!-- /code-group -->

इस भाग में, आपको `faccessat` को `fs/open.c` में खोजकर उसे हुक करना चाहिए।

### sys_reboot हुक <Badge type="danger" text="Required"/> {#sys-reboot-hook}

इस हुक के लिए, विभिन्न कर्नेल संस्करण असंगत हैं, इसलिए इसे यहाँ अलग से समझाया
गया है

<!-- code-group -->

```diff [3.11+]
--- a/kernel/reboot.c
+++ b/kernel/reboot.c
@@ -277,6 +277,11 @@ static DEFINE_MUTEX(reboot_mutex);
  *
  * reboot doesn't sync: do that yourself before calling this.
  */
+
+#ifdef CONFIG_KSU_MANUAL_HOOK
+extern int ksu_handle_sys_reboot(int magic1, int magic2, unsigned int cmd, void __user **arg);
+#endif
+
 SYSCALL_DEFINE4(reboot, int, magic1, int, magic2, unsigned int, cmd,
 		void __user *, arg)
 {
@@ -284,6 +289,9 @@ SYSCALL_DEFINE4(reboot, int, magic1, int, magic2, unsigned int, cmd,
 	char buffer[256];
 	int ret = 0;

+#ifdef CONFIG_KSU_MANUAL_HOOK
+	ksu_handle_sys_reboot(magic1, magic2, cmd, &arg);
+#endif
 	/* We only trust the superuser with rebooting the system. */
 	if (!ns_capable(pid_ns->user_ns, CAP_SYS_BOOT))
 		return -EPERM;
```

```diff [3.11-]
diff --git a/kernel/sys.c b/kernel/sys.c
index a3bef5bd..08d196f5 100644
--- a/kernel/sys.c
+++ b/kernel/sys.c
@@ -455,6 +455,10 @@ EXPORT_SYMBOL_GPL(kernel_power_off);

 static DEFINE_MUTEX(reboot_mutex);

+#ifdef CONFIG_KSU_MANUAL_HOOK
+extern int ksu_handle_sys_reboot(int magic1, int magic2, unsigned int cmd, void __user **arg);
+#endif
+
 /*
  * Reboot system call: for obvious reasons only root may call it,
  * and even root needs to set up some magic numbers in the registers
@@ -470,6 +474,10 @@ SYSCALL_DEFINE4(reboot, int, magic1, int, magic2, unsigned int, cmd,
        char buffer[256];
        int ret = 0;

+#ifdef CONFIG_KSU_MANUAL_HOOK
+       ksu_handle_sys_reboot(magic1, magic2, cmd, &arg);
+#endif
+
        /* We only trust the superuser with rebooting the system. */
        if (!ns_capable(pid_ns->user_ns, CAP_SYS_BOOT))
                return -EPERM;
```

<!-- /code-group -->

इस भाग में, आपको `reboot` SYSCALL को `kernel/reboot.c` में खोजकर उसे हुक करना
चाहिए। ध्यान दें कि 3.11- कर्नेल के लिए, आपको इसके बजाय `reboot` को
`kernel/sys.c` में हुक करना होगा।

### input हुक <Badge type="tip" text="Conditionally Required"/> {#input-hook}

<!-- warning title -->

यह मैनुअल हुक आम तौर पर आवश्यक नहीं होता

उन कर्नेल के लिए जिनमें input handler दूषित नहीं है, यह हुक input handler के
माध्यम से स्वचालित रूप से लागू हो सकता है बशर्ते
`CONFIG_KSU_MANUAL_HOOK_AUTO_INPUT_HOOK` सक्षम हो।

<!-- /warning -->

<!-- code-group -->

```diff [input.c]
--- a/drivers/input/input.c
+++ b/drivers/input/input.c
@@ -436,11 +436,22 @@ static void input_handle_event(struct input_dev *dev,
  * to 'seed' initial state of a switch or initial position of absolute
  * axis, etc.
  */
+#ifdef CONFIG_KSU_MANUAL_HOOK
+extern bool ksu_input_hook __read_mostly;
+extern __attribute__((cold)) int ksu_handle_input_handle_event(
+			unsigned int *type, unsigned int *code, int *value);
+#endif
+
 void input_event(struct input_dev *dev,
 		 unsigned int type, unsigned int code, int value)
 {
 	unsigned long flags;

+#ifdef CONFIG_KSU_MANUAL_HOOK
+	if (unlikely(ksu_input_hook))
+		ksu_handle_input_handle_event(&type, &code, &value);
+#endif
+
 	if (is_event_supported(type, dev->evbit, EV_MAX)) {

 		spin_lock_irqsave(&dev->event_lock, flags);
```

<!-- /code-group -->

इस भाग में, आपको `input_event` को `drivers/input/input.c` में खोजकर उसे हुक करना
चाहिए।

### setuid हुक <Badge type="warning" text="6.8+ Required"/> {#setuid-hook}

<!-- warning title -->

अधिकांश संस्करणों में इस मैनुअल हुक की आवश्यकता नहीं होती।

कर्नेल 6.8 (6.8 शामिल नहीं) और उससे नीचे के लिए, यह हुक LSM के माध्यम से
स्वचालित रूप से लागू हो सकता है बशर्ते `CONFIG_KSU_MANUAL_HOOK_AUTO_SETUID_HOOK`
सक्षम हो।

<!-- /warning -->

<!-- code-group -->

```diff [4.17+]
diff --git a/kernel/sys.c b/kernel/sys.c
index 4a87dc5fa..aac25df8c 100644
--- a/kernel/sys.c
+++ b/kernel/sys.c
@@ -679,6 +679,10 @@ SYSCALL_DEFINE1(setuid, uid_t, uid)
 }


+#ifdef CONFIG_KSU_MANUAL_HOOK
+extern int ksu_handle_setresuid(uid_t ruid, uid_t euid, uid_t suid);
+#endif
+
 /*
  * This function implements a generic ability to update ruid, euid,
  * and suid.  This allows you to implement the 4.4 compatible seteuid().
@@ -692,6 +696,10 @@ long __sys_setresuid(uid_t ruid, uid_t euid, uid_t suid)
        kuid_t kruid, keuid, ksuid;
        bool ruid_new, euid_new, suid_new;

+#ifdef CONFIG_KSU_MANUAL_HOOK
+       (void)ksu_handle_setresuid(ruid, euid, suid);
+#endif
+
        kruid = make_kuid(ns, ruid);
        keuid = make_kuid(ns, euid);
        ksuid = make_kuid(ns, suid);
```

```diff [4.17-]
diff --git a/kernel/sys.c b/kernel/sys.c
index a3bef5bd..0b116d7c 100644
--- a/kernel/sys.c
+++ b/kernel/sys.c
@@ -835,6 +843,9 @@ error:
        return retval;
 }

+#ifdef CONFIG_KSU_MANUAL_HOOK
+extern int ksu_handle_setresuid(uid_t ruid, uid_t euid, uid_t suid);
+#endif

 /*
  * This function implements a generic ability to update ruid, euid,
@@ -848,6 +859,10 @@ SYSCALL_DEFINE3(setresuid, uid_t, ruid, uid_t, euid, uid_t, suid)
        int retval;
        kuid_t kruid, keuid, ksuid;

+#ifdef CONFIG_KSU_MANUAL_HOOK
+       (void)ksu_handle_setresuid(ruid, euid, suid);
+#endif
+
        kruid = make_kuid(ns, ruid);
        keuid = make_kuid(ns, euid);
        ksuid = make_kuid(ns, suid);
```

<!-- /code-group -->

इस भाग में, आपको `__sys_setresuid` को `kernel/sys.c` में खोजकर उन्हें हुक करना
चाहिए। ध्यान दें कि 4.17- कर्नेल के लिए, आपको इसके बजाय `setresuid` को हुक करना
होगा।

### sys_read हुक <Badge type="warning" text="6.8+ Required"/> {#sys-read-hook}

<!-- warning title -->

अधिकांश संस्करणों में इस मैनुअल हुक की आवश्यकता नहीं होती।

कर्नेल 6.8 (6.8 शामिल नहीं) और उससे नीचे के लिए, यह हुक LSM के माध्यम से
स्वचालित रूप से लागू हो सकता है बशर्ते `CONFIG_KSU_MANUAL_HOOK_AUTO_INITRC_HOOK`
सक्षम हो।

<!-- /warning -->

<!-- code-group -->

```diff [4.19+]
--- a/fs/read_write.c
+++ b/fs/read_write.c
@@ -586,8 +586,18 @@ ssize_t ksys_read(unsigned int fd, char __user *buf, size_t count)
 	return ret;
 }

+#ifdef CONFIG_KSU_MANUAL_HOOK
+extern bool ksu_init_rc_hook __read_mostly;
+extern __attribute__((cold)) int ksu_handle_sys_read(unsigned int fd,
+				char __user **buf_ptr, size_t *count_ptr);
+#endif
+
 SYSCALL_DEFINE3(read, unsigned int, fd, char __user *, buf, size_t, count)
 {
+#ifdef CONFIG_KSU_MANUAL_HOOK
+	if (unlikely(ksu_init_rc_hook))
+		ksu_handle_sys_read(fd, &buf, &count);
+#endif
 	return ksys_read(fd, buf, count);
 }
```

```diff [4.19-]
--- a/fs/read_write.c
+++ b/fs/read_write.c
@@ -568,11 +568,21 @@ static inline void file_pos_write(struct file *file, loff_t pos)
 		file->f_pos = pos;
 }

+#ifdef CONFIG_KSU_MANUAL_HOOK
+extern bool ksu_init_rc_hook __read_mostly;
+extern __attribute__((cold)) int ksu_handle_sys_read(unsigned int fd,
+				char __user **buf_ptr, size_t *count_ptr);
+#endif
+
 SYSCALL_DEFINE3(read, unsigned int, fd, char __user *, buf, size_t, count)
 {
 	struct fd f = fdget_pos(fd);
 	ssize_t ret = -EBADF;

+#ifdef CONFIG_KSU_MANUAL_HOOK
+	if (unlikely(ksu_init_rc_hook))
+		ksu_handle_sys_read(fd, &buf, &count);
+#endif
 	if (f.file) {
 		loff_t pos = file_pos_read(f.file);
 		ret = vfs_read(f.file, buf, count, &pos);
```

<!-- /code-group -->

इस भाग में, आपको `read` को `fs/read_write.c` में खोजकर उसे हुक करना चाहिए। ध्यान
दें कि 4.19- कर्नेल के लिए, आपको केवल `read` को हुक करना है, और आप `ksys_read`
को अनदेखा कर सकते हैं क्योंकि उन संस्करणों में यह `read` के माध्यम से लागू किया
गया है।

## स्टैटिक प्रतीक निर्यात {#static-symbol-export}

<!-- tip title -->

सुझाव

आप इन परिवर्तनों से बचने के लिए `CONFIG_KALLSYMS_ALL` Kconfig सक्षम करना चुन
सकते हैं।

<!-- /tip -->

<!-- danger title -->

सूचना

जब कर्नेल `CONFIG_KALLSYMS_ALL` Kconfig सक्षम नहीं करता, तो BakaSU यहाँ प्रत्येक
निर्यात की जाँच करेगा, यदि कोई भी अनुपलब्ध है, तो यह **कंपाइलेशन को विफल कर
देगा**।

<!-- /danger -->

### write_op <Badge type="danger" text="Required"/>

<!-- code-group -->

```diff [4.18-]
--- a/security/selinux/selinuxfs.c
+++ b/security/selinux/selinuxfs.c
@@ -XXXX,X +XXXX,X @@
-static ssize_t (*write_op[])(struct file *, char *, size_t) = {
+ssize_t (*write_op[])(struct file *, char *, size_t) = {
 	[SEL_ACCESS] = sel_write_access,
 	[SEL_CREATE] = sel_write_create,
```

```diff [4.19+]
--- a/security/selinux/selinuxfs.c
+++ b/security/selinux/selinuxfs.c
@@ -XXXX,X +XXXX,X @@
-static ssize_t (*const write_op[])(struct file *, char *, size_t) = {
+ssize_t (*const write_op[])(struct file *, char *, size_t) = {
 	[SEL_ACCESS] = sel_write_access,
 	[SEL_CREATE] = sel_write_create,
```

<!-- /code-group -->

आप `write_op` की परिभाषा `security/selinux/selinuxfs.c` में खोजें और उसके पहले
`static` कीवर्ड हटा दें। 4.19 से शुरू होकर परिभाषा में `const` होता है; `const`
रखें और केवल `static` हटाएँ।

### sel_handle_status_ops <Badge type="danger" text="Required"/>

```diff
--- a/security/selinux/selinuxfs.c
+++ b/security/selinux/selinuxfs.c
@@ -XXXX,X +XXXX,X @@
-static const struct file_operations sel_handle_status_ops = {
+const struct file_operations sel_handle_status_ops = {
 	.open		= sel_open_handle_status,
 	.read		= sel_read_handle_status,
 	.mmap		= sel_mmap_handle_status,
```

`static` को `sel_handle_status_ops` की परिभाषा से हटाएँ, जो
`security/selinux/selinuxfs.c` में है।

### security_dump_masked_av <Badge type="danger" text="Required"/>

<!-- code-group -->

```diff [4.16-]
diff --git a/security/selinux/ss/services.c b/security/selinux/ss/services.c
--- a/security/selinux/ss/services.c
+++ b/security/selinux/ss/services.c
@@ -XXXX,X +XXXX,X @@
-static void security_dump_masked_av(struct context *scontext,
+void security_dump_masked_av(struct context *scontext,
 				    struct context *tcontext,
 				    u16 tclass,
 				    u32 permissions,
 				    const char *reason)
 {
 	struct common_datum *common_dat;
 	struct class_datum *tclass_dat;
```

```diff [4.17+]
diff --git a/security/selinux/ss/services.c b/security/selinux/ss/services.c
--- a/security/selinux/ss/services.c
+++ b/security/selinux/ss/services.c
@@ -XXXX,X +XXXX,X @@
-static void security_dump_masked_av(struct policydb *policydb,
+void security_dump_masked_av(struct policydb *policydb,
 				    struct context *scontext,
 				    struct context *tcontext,
 				    u16 tclass,
 				    u32 permissions,
 				    const char *reason)
 {
 	struct common_datum *common_dat;
 	struct class_datum *tclass_dat;
```

<!-- /code-group -->

`static` को `security_dump_masked_av` की परिभाषा से हटाएँ, जो
`security/selinux/ss/services.c` में है। 4.17 से पहला पैरामीटर
`struct policydb *policydb` है; कर्नेल 4.16 और उससे पहले में यह पैरामीटर नहीं
होता।

### context_struct_compute_av <Badge type="danger" text="Required"/>

<!-- code-group -->

```diff [4.2-]
diff --git a/security/selinux/ss/services.c b/security/selinux/ss/services.c
--- a/security/selinux/ss/services.c
+++ b/security/selinux/ss/services.c
@@ -XXXX,X +XXXX,X @@
-static void context_struct_compute_av(struct context *scontext,
+void context_struct_compute_av(struct context *scontext,
 				      struct context *tcontext,
 				      u16 tclass,
 				      struct av_decision *avd)
 {
```

```diff [4.3 - 4.16]
diff --git a/security/selinux/ss/services.c b/security/selinux/ss/services.c
--- a/security/selinux/ss/services.c
+++ b/security/selinux/ss/services.c
@@ -XXXX,X +XXXX,X @@
-static void context_struct_compute_av(struct context *scontext,
+void context_struct_compute_av(struct context *scontext,
 					struct context *tcontext,
 					u16 tclass,
 					struct av_decision *avd,
 					struct extended_perms *xperms)
 {
```

```diff [4.17+]
diff --git a/security/selinux/ss/services.c b/security/selinux/ss/services.c
--- a/security/selinux/ss/services.c
+++ b/security/selinux/ss/services.c
@@ -XXXX,X +XXXX,X @@
-static void context_struct_compute_av(struct policydb *policydb,
+void context_struct_compute_av(struct policydb *policydb,
 				      struct context *scontext,
 				      struct context *tcontext,
 				      u16 tclass,
 				      struct av_decision *avd,
 				      struct extended_perms *xperms)
 {
```

<!-- /code-group -->

`static` को `context_struct_compute_av` की परिभाषा से हटाएँ, जो
`security/selinux/ss/services.c` में है। 4.3 से यह
`struct extended_perms *xperms` पैरामीटर जोड़ता है; 4.17 से यह
`struct policydb *policydb` जोड़ता है।

नोट: फ़ाइल के शीर्ष के पास फ़ॉरवर्ड घोषणा से भी `static` हटाएँ:

<!-- code-group -->

```diff [4.2-]
@@ -XXXX,X +XXXX,X @@
-static void context_struct_compute_av(struct context *scontext,
+void context_struct_compute_av(struct context *scontext,
 				      struct context *tcontext,
 				      u16 tclass,
 				      struct av_decision *avd);
```

```diff [4.3 - 4.16]
@@ -XXXX,X +XXXX,X @@
-static void context_struct_compute_av(struct context *scontext,
+void context_struct_compute_av(struct context *scontext,
 					struct context *tcontext,
 					u16 tclass,
 					struct av_decision *avd,
 					struct extended_perms *xperms);
```

```diff [4.17+]
@@ -XXXX,X +XXXX,X @@
-static void context_struct_compute_av(struct policydb *policydb,
+void context_struct_compute_av(struct policydb *policydb,
 				      struct context *scontext,
 				      struct context *tcontext,
 				      u16 tclass,
 				      struct av_decision *avd,
 				      struct extended_perms *xperms);
```

<!-- /code-group -->

### inode_doinit_with_dentry <Badge type="danger" text="Required"/>

```diff
--- a/security/selinux/hooks.c
+++ b/security/selinux/hooks.c
@@ -XXXX,X +XXXX,X @@
/* The inode's security attributes must be initialized before first use. */
-static int inode_doinit_with_dentry(struct inode *inode, struct dentry *opt_dentry)
+int inode_doinit_with_dentry(struct inode *inode, struct dentry *opt_dentry)
```

`static` को `inode_doinit_with_dentry` की परिभाषा से हटाएँ, जो
`security/selinux/hooks.c` में है।

नोट: फ़ाइल के शीर्ष के पास फ़ॉरवर्ड घोषणा से भी `static` हटाएँ:

```diff
@@ -XXXX,X +XXXX,X @@
-static int inode_doinit_with_dentry(struct inode *inode, struct dentry *opt_dentry);
+int inode_doinit_with_dentry(struct inode *inode, struct dentry *opt_dentry);
```

### latest_granting <Badge type="warning" text="4.17- Required"/>

<!-- info -->

जब कर्नेल में `selinux_state` संरचना नहीं होती, तो आपको `latest_granting` की
परिभाषा संशोधित करनी चाहिए

<!-- /info -->

```diff
--- a/security/selinux/ss/services.c
+++ b/security/selinux/ss/services.c
@@ -XXXX,X +XXXX,X @@
 * occurs.
 */
-static u32 latest_granting;
+u32 latest_granting;
```

`static` को `latest_granting` की परिभाषा से हटाएँ, जो
`security/selinux/ss/services.c` में है।

### sidtab <Badge type="warning" text="4.17- Conditionally Required"/>

<!-- info -->

जब कर्नेल में `selinux_state` संरचना नहीं होती, तो आपको `sidtab` की परिभाषा
संशोधित करनी चाहिए।

<!-- /info -->

```diff
--- a/security/selinux/ss/services.c
+++ b/security/selinux/ss/services.c
@@ -XXXX,X +XXXX,X @@
-static struct sidtab sidtab;
+struct sidtab sidtab;
```

`static` को `sidtab` की परिभाषा से हटाएँ, जो `security/selinux/ss/services.c`
में है

यदि यह परिभाषा न मिले, तो कृपया इस भाग को अनदेखा करें।

### selinux_status_page & selinux_status_lock <Badge type="warning" text="4.17- Conditionally Required"/>

<!-- info -->

जब कर्नेल में `selinux_state` संरचना नहीं होती, तो आपको `selinux_status_page` और
`selinux_status_lock` की परिभाषाएँ संशोधित करनी चाहिए।

<!-- /info -->

```diff
--- a/security/selinux/ss/status.c
+++ b/security/selinux/ss/status.c
@@ -XXXX,X +XXXX,X @@
 * In most cases, application shall confirm the kernel status is not
 * changed without any system call invocations.
 */
-static struct page *selinux_status_page;
-static DEFINE_MUTEX(selinux_status_lock);
+struct page *selinux_status_page;
+DEFINE_MUTEX(selinux_status_lock);
```

`static` को `selinux_status_page` और `selinux_status_lock` की परिभाषाओं से
हटाएँ, जो `security/selinux/ss/status.c` में हैं

यदि यह परिभाषा न मिले, तो कृपया इस भाग को अनदेखा करें।

### policy_rwlock <Badge type="warning" text="4.17- Conditionally Required"/> {#policy-rwlock-export}

<!-- info -->

जब कर्नेल में `selinux_state` संरचना नहीं होती, तो आपको `policy_rwlock` की
परिभाषा संशोधित करनी चाहिए।

<!-- /info -->

```diff
diff --git a/security/selinux/ss/services.c b/security/selinux/ss/services.c
index b818410d2418..ea2f3022744f 100644
--- a/security/selinux/ss/services.c
+++ b/security/selinux/ss/services.c
@@ -76,7 +76,7 @@ int selinux_policycap_netpeer;
 int selinux_policycap_openperm;
 int selinux_policycap_alwaysnetwork;

-static DEFINE_RWLOCK(policy_rwlock);
+DEFINE_RWLOCK(policy_rwlock);

 static struct sidtab sidtab;
 struct policydb policydb;
```

`static` को `policy_rwlock` की परिभाषा से हटाएँ, जो
`security/selinux/ss/services.c` में है

यदि यह परिभाषा न मिले, तो कृपया इस भाग को अनदेखा करें।

### sel_mutex <Badge type="warning" text="4.17- Conditionally Required"/> {#sel-mutex-export}

<!-- info -->

जब कर्नेल में `selinux_state` संरचना नहीं होती, तो आपको `sel_mutex` की परिभाषा
संशोधित करनी चाहिए।

<!-- /info -->

```diff
--- a/security/selinux/selinuxfs.c
+++ b/security/selinux/selinuxfs.c
@@ -41,23 +42,6 @@
 #include "objsec.h"
 #include "conditional.h
-static DEFINE_MUTEX(sel_mutex);
+DEFINE_MUTEX(sel_mutex);
```

`static` को `sel_mutex` की परिभाषा से हटाएँ, जो `security/selinux/selinuxfs.c`
में है

यदि यह परिभाषा न मिले, तो कृपया इस भाग को अनदेखा करें।

### selinux_ops <Badge type="danger" text="4.2- Required"/> {#selinux-ops-export}

```diff
--- a/security/selinux/hooks.c
+++ b/security/selinux/hooks.c
@@ -XXXX,X +XXXX,X @@
-static struct security_operations selinux_ops = {
+struct security_operations selinux_ops = {
   .name =        "selinux",
```

`static` को `selinux_ops` की परिभाषा से हटाएँ, जो `security/selinux/hooks.c` में
है।
