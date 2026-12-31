---
description: "Pronađite obavezne i neobavezne kuke za integraciju BakaSU-a u Linux jezgru, s primjerima zakrpa za svaku izvornu datoteku."
sidebar: { "label": "Ručne kuke", "order": 0, "group": "Početak rada", "parent": "/guide/build" }
cbf: [4]
---

# Referenca za ručnu integraciju {#hooks}

## Ručne kuke

<!-- danger title -->

Napomena：

BakaSU će provjeriti svaku kuku navedenu ovdje, a ako neka nedostaje,
**uzrokovat će neuspjeh izgradnje**.

<!-- /danger -->

### Kuka za stat <Badge type="danger" text="Required"/> {#stat-hook}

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

U ovom dijelu trebate pronaći `newfstatat` i `newfstat` u `fs/stat.c` i zakačiti
ih. Za 32-bitni su također trebate zakačiti `fstatat64` i `fstat64` zbog
povratne vrijednosti.

### Kuka za execve <Badge type="danger" text="Required"/> {#execve-hooks}

Mjesto kuke za execve razlikuje se između verzija jezgre. Odaberite zakrpu koja
odgovara funkciji i strukturi izvornog koda koja je doista prisutna u
`fs/exec.c`. Sve tri funkcije koriste isti uzorak kuke: pozovite pre-kuku prije
nego exec započne i odgovarajuću post-kuku prije povratka.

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

- `do_execve_common` (≤ 3.13): prima `const char *filename`; koristite
  `ksu_handle_execve_common` i `ksu_handle_post_execve_common`.
- `__do_execve_file` (4.18 – 5.8): funkcija koja izvršava exec u tom rasponu.
  `do_execveat_common` je samo tanki omotač koji je poziva, zato nemojte
  zakačiti obje.
- `do_execveat_common` (5.9 – 6.19): koristi `bprm_execve()` i `alloc_bprm()`;
  koristite odgovarajuću zakrpu.
- `do_execveat_common` (7.0+): koristi `CLASS(bprm, bprm)` čišćenje. Zakrpa
  pretvara preostale `return` naredbe u `goto out_ret` kako bi se post-kuka
  izvršila na svakom putu povratka.
- Prijelazne verzije: u 3.14 – 3.18 `do_execve_common` prima
  `struct filename *`, a u 3.19 – 4.17 `do_execveat_common` je još uvijek
  izravna implementacija. Obje su strukturno bliske funkciji `__do_execve_file`
  (bez parametra `file`); koristite `ksu_handle_execveat` i
  `ksu_handle_post_execveat` te prilagodite zakrpu za `__do_execve_file` potpisu
  funkcije.

### Kuka za faccessat <Badge type="danger" text="Required"/> {#faccessat-hook}

Za ovu kuku različite verzije jezgre nisu usklađene, pa je ovdje objašnjena
zasebno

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

U ovom dijelu trebate pronaći `faccessat` u `fs/open.c` i zakačiti ga.

### Kuka za sys_reboot <Badge type="danger" text="Required"/> {#sys-reboot-hook}

Za ovu kuku različite verzije jezgre nisu usklađene, pa je ovdje objašnjena
zasebno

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

U ovom dijelu trebate pronaći `reboot` SYSCALL u `kernel/reboot.c` i zakačiti
ga. Imajte na umu da za jezgre 3.11- morate umjesto toga zakačiti `reboot` u
`kernel/sys.c`.

### Kuka za input <Badge type="tip" text="Conditionally Required"/> {#input-hook}

<!-- warning title -->

Ova ručna kuka općenito nije potrebna

Za jezgre u kojima input handler nije oštećen, ova se kuka može automatski
primijeniti putem input handlera sve dok je omogućen
`CONFIG_KSU_MANUAL_HOOK_AUTO_INPUT_HOOK`.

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

U ovom dijelu trebate pronaći `input_event` u `drivers/input/input.c` i zakačiti
ga.

### Kuka za setuid <Badge type="warning" text="6.8+ Required"/> {#setuid-hook}

<!-- warning title -->

Većina verzija ne zahtijeva ovu ručnu kuku.

Za jezgru 6.8 (ne uključujući 6.8) i starije, ova se kuka može automatski
primijeniti putem LSM-a sve dok je omogućen
`CONFIG_KSU_MANUAL_HOOK_AUTO_SETUID_HOOK`.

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

U ovom dijelu trebate pronaći `__sys_setresuid` u `kernel/sys.c` i zakačiti ih.
Imajte na umu da za jezgre 4.17- morate umjesto toga zakačiti `setresuid`.

### Kuka za sys_read <Badge type="warning" text="6.8+ Required"/> {#sys-read-hook}

<!-- warning title -->

Većina verzija ne zahtijeva ovu ručnu kuku.

Za jezgru 6.8 (ne uključujući 6.8) i starije, ova se kuka može automatski
primijeniti putem LSM-a sve dok je omogućen
`CONFIG_KSU_MANUAL_HOOK_AUTO_INITRC_HOOK`.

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

U ovom dijelu trebate pronaći `read` u `fs/read_write.c` i zakačiti ga. Imajte
na umu da za jezgre 4.19- trebate zakačiti samo `read`, a `ksys_read` možete
zanemariti jer je u tim verzijama implementiran putem `read`.

## Izvoz statičkih simbola {#static-symbol-export}

<!-- tip title -->

Savjet

Možete odabrati omogućavanje Kconfig opcije `CONFIG_KALLSYMS_ALL` kako biste
izbjegli te promjene.

<!-- /tip -->

<!-- danger title -->

Napomena：

Kada jezgra ne omogućuje Kconfig opciju `CONFIG_KALLSYMS_ALL`, BakaSU će
provjeriti svaki izvoz naveden ovdje; ako neki nedostaje, **uzrokovat će
neuspjeh izgradnje**.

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

Pronađite definiciju `write_op` u `security/selinux/selinuxfs.c` i uklonite
ključnu riječ `static` ispred nje. Počevši od 4.19, definicija sadrži `const`;
zadržite `const` i uklonite samo `static`.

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

Uklonite `static` iz definicije `sel_handle_status_ops` u
`security/selinux/selinuxfs.c`.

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

Uklonite `static` iz definicije `security_dump_masked_av` u
`security/selinux/ss/services.c`. Počevši od 4.17, prvi parametar je
`struct policydb *policydb`; jezgre 4.16 i starije nemaju taj parametar.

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

Uklonite `static` iz definicije `context_struct_compute_av` u
`security/selinux/ss/services.c`. Počevši od 4.3, dodaje parametar
`struct extended_perms *xperms`; počevši od 4.17, dodaje
`struct policydb *policydb`.

Napomena: uklonite `static` i iz prethodne deklaracije pri vrhu datoteke:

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

Uklonite `static` iz definicije `inode_doinit_with_dentry` u
`security/selinux/hooks.c`.

Napomena: uklonite `static` i iz prethodne deklaracije pri vrhu datoteke:

```diff
@@ -XXXX,X +XXXX,X @@
-static int inode_doinit_with_dentry(struct inode *inode, struct dentry *opt_dentry);
+int inode_doinit_with_dentry(struct inode *inode, struct dentry *opt_dentry);
```

### latest_granting <Badge type="warning" text="4.17- Required"/>

<!-- info -->

Kada jezgra nema strukturu `selinux_state`, trebate izmijeniti definiciju
`latest_granting`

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

Uklonite `static` iz definicije `latest_granting` u
`security/selinux/ss/services.c`.

### sidtab <Badge type="warning" text="4.17- Conditionally Required"/>

<!-- info -->

Kada jezgra nema strukturu `selinux_state`, trebate izmijeniti definiciju
`sidtab`.

<!-- /info -->

```diff
--- a/security/selinux/ss/services.c
+++ b/security/selinux/ss/services.c
@@ -XXXX,X +XXXX,X @@
-static struct sidtab sidtab;
+struct sidtab sidtab;
```

Uklonite `static` iz definicije `sidtab` u `security/selinux/ss/services.c`

Ako ova definicija nije pronađena, zanemarite ovaj dio.

### selinux_status_page & selinux_status_lock <Badge type="warning" text="4.17- Conditionally Required"/>

<!-- info -->

Kada jezgra nema strukturu `selinux_state`, trebate izmijeniti definicije
`selinux_status_page` i `selinux_status_lock`.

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

Uklonite `static` iz definicija `selinux_status_page` i `selinux_status_lock` u
`security/selinux/ss/status.c`

Ako ova definicija nije pronađena, zanemarite ovaj dio.

### policy_rwlock <Badge type="warning" text="4.17- Conditionally Required"/> {#policy-rwlock-export}

<!-- info -->

Kada jezgra nema strukturu `selinux_state`, trebate izmijeniti definiciju
`policy_rwlock`.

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

Uklonite `static` iz definicije `policy_rwlock` u
`security/selinux/ss/services.c`

Ako ova definicija nije pronađena, zanemarite ovaj dio.

### sel_mutex <Badge type="warning" text="4.17- Conditionally Required"/> {#sel-mutex-export}

<!-- info -->

Kada jezgra nema strukturu `selinux_state`, trebate izmijeniti definiciju
`sel_mutex`.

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

Uklonite `static` iz definicije `sel_mutex` u `security/selinux/selinuxfs.c`

Ako ova definicija nije pronađena, zanemarite ovaj dio.

### selinux_ops <Badge type="danger" text="4.2- Required"/> {#selinux-ops-export}

```diff
--- a/security/selinux/hooks.c
+++ b/security/selinux/hooks.c
@@ -XXXX,X +XXXX,X @@
-static struct security_operations selinux_ops = {
+struct security_operations selinux_ops = {
   .name =        "selinux",
```

Uklonite `static` iz definicije `selinux_ops` u `security/selinux/hooks.c`.
