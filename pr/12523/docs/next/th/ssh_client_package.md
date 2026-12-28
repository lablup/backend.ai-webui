---
navTitle: เชื่อมต่อ SSH ด้วยแพ็กเกจไคลเอนต์
---

<a id="establish-ssh-connection-with-backendai-client-package"></a>

# ตั้งค่าการเชื่อมต่อ SSH ด้วยแพ็กเกจ Backend.AI Client

เอกสารนี้อธิบายวิธีการสร้างการเชื่อมต่อ SSH ไปยังเซสชันการคำนวณ
ในสภาพแวดล้อมที่ไม่สามารถใช้ส่วนติดต่อผู้ใช้แบบกราฟิก (GUI) ได้

โดยทั่วไป โหนด GPU ที่เรียกใช้เซสชันการคำนวณ (คอนเทนเนอร์) ไม่สามารถเข้าถึงได้
โดยตรงจากภายนอก ดังนั้น เพื่อสร้างการเชื่อมต่อ SSH หรือ sFTP
ไปยังเซสชันการคำนวณ จำเป็นต้องเริ่มต้นพร็อกซีในพื้นที่ที่สร้างอุโมงค์
เพื่อถ่ายทอดการเชื่อมต่อระหว่างผู้ใช้และเซสชัน การใช้
แพ็กเกจ Backend.AI Client กระบวนการนี้ค่อนข้างง่ายในการกำหนดค่า

<a id="prepare-backendai-client-package"></a>

## เตรียมแพ็กเกจ Backend.AI Client

<a id="prepare-with-docker-image"></a>

### เตรียมด้วยอิมเมจ Docker

แพ็กเกจ Backend.AI Client มีให้ใช้งานเป็นอิมเมจ Docker คุณสามารถดึง
อิมเมจจาก Docker Hub ได้ด้วยคำสั่งต่อไปนี้:

```bash
docker pull lablup/backend.ai-client

# หากคุณต้องการใช้เวอร์ชันที่ระบุ คุณสามารถดึงอิมเมจได้ด้วยคำสั่งต่อไปนี้:
docker pull lablup/backend.ai-client:${VERSION}
```

เวอร์ชันของเซิร์ฟเวอร์ Backend.AI สามารถพบได้ในเมนู "เกี่ยวกับ Backend.AI" ที่
ปรากฏขึ้นเมื่อคุณคลิกที่ไอคอนรูปคนที่มุมขวาบนของ Web UI

![=350px](images/check_backend_server_version.webp)

เรียกใช้อิมเมจ Docker ด้วยคำสั่งต่อไปนี้:

```bash
docker run --rm -it lablup/backend.ai-client bash
```

ตรวจสอบว่าคำสั่ง `backend.ai` พร้อมใช้งานในคอนเทนเนอร์หรือไม่ หาก
พร้อมใช้งาน ข้อความช่วยเหลือจะแสดงขึ้น

```bash
backend.ai
```

<a id="prepare-directly-from-host-with-a-python-virtual-environment"></a>

### เตรียมโดยตรงจากโฮสต์ด้วยสภาพแวดล้อมเสมือน Python

หากคุณไม่สามารถหรือไม่ต้องการใช้ Docker คุณสามารถติดตั้งแพ็กเกจ Backend.AI Client
โดยตรงบนเครื่องโฮสต์ของคุณได้ ข้อกำหนดเบื้องต้นคือ:

- เวอร์ชัน Python ที่จำเป็นอาจแตกต่างกันไปขึ้นอยู่กับเวอร์ชันของ Backend.AI Client
  คุณสามารถตรวจสอบตารางความเข้ากันได้ที่
  https://github.com/lablup/backend.ai#python-version-compatibility
- อาจจำเป็นต้องใช้คอมไพเลอร์ `clang`
- อาจจำเป็นต้องใช้แพ็กเกจ `zstd` หากคุณใช้ Python binary ของ `indygreg`

ขอแนะนำให้ใช้สภาพแวดล้อมเสมือน Python ในการติดตั้งแพ็กเกจ
วิธีหนึ่งคือใช้ Python binary ที่สร้างแบบคงที่จาก
คลัง `indygreg` ดาวน์โหลด binary ที่ตรงกับสถาปัตยกรรมเครื่องในพื้นที่ของคุณ
จากหน้าต่อไปนี้และแตกไฟล์

- https://github.com/indygreg/python-build-standalone/releases
- หากคุณใช้สภาพแวดล้อม Ubuntu แบบ x86 ที่ได้รับความนิยม คุณสามารถดาวน์โหลดและ
  แตกไฟล์ได้ดังต่อไปนี้:

  ```bash
  $ wget https://github.com/indygreg/python-build-standalone/releases/download/20240224/cpython-3.11.8+20240224-x86_64-unknown-linux-gnu-pgo-full.tar.zst
  $ tar -I unzstd -xvf *.tar.zst
  ```

หลังจากแตกไฟล์ binary แล้ว จะมีการสร้างไดเรกทอรี `python` ภายใต้
ไดเรกทอรีปัจจุบัน คุณสามารถตรวจสอบเวอร์ชันของ Python ที่ดาวน์โหลดได้โดยเรียกใช้
คำสั่งต่อไปนี้

```shellsession
$ ./python/install/bin/python3 -V
Python 3.11.8
```

เพื่อหลีกเลี่ยงไม่ให้ส่งผลกระทบต่อสภาพแวดล้อม Python อื่น ๆ บนระบบ ขอแนะนำให้
สร้างสภาพแวดล้อมเสมือน Python แยกต่างหาก เมื่อคุณเรียกใช้
คำสั่งต่อไปนี้ จะมีการสร้างสภาพแวดล้อมเสมือน Python ภายใต้ไดเรกทอรี
`.venv.`

```bash
./python/install/bin/python3 -m venv .venv
```

เปิดใช้งานสภาพแวดล้อมเสมือน เนื่องจากมีการเปิดใช้งานสภาพแวดล้อมเสมือนใหม่แล้ว
จะมีเพียงแพ็กเกจ `pip` และ `setuptools` เท่านั้นที่ติดตั้งไว้เมื่อ
คุณเรียกใช้คำสั่ง `pip list`

```shellsession
$ source .venv/bin/activate
(.venv) $ pip list
Package    Version
---------- -------
pip        24.0
setuptools 65.5.0
```

ตอนนี้ ติดตั้งแพ็กเกจ Backend.AI Client ติดตั้งแพ็กเกจไคลเอ็นต์ตาม
เวอร์ชันของเซิร์ฟเวอร์ ที่นี่เราสมมติว่าเวอร์ชันคือ 23.09 หาก
มีข้อผิดพลาดที่เกี่ยวข้องกับการติดตั้งเกิดขึ้นกับแพ็กเกจ `netifaces` คุณอาจต้อง
ลดเวอร์ชันของ `pip` และ `setuptools` ตรวจสอบว่าคำสั่ง `backend.ai`
พร้อมใช้งานหรือไม่

```bash
(.venv) $ pip install -U pip==24.0 && pip install -U setuptools==65.5.0
(.venv) $ pip install -U backend.ai-client~=23.09
(.venv) $ backend.ai
```

<a id="setting-up-server-connection-for-cli"></a>

## การตั้งค่าการเชื่อมต่อเซิร์ฟเวอร์สำหรับ CLI

สร้างไฟล์ `.env` และเพิ่มเนื้อหาต่อไปนี้ ใช้ที่อยู่เดียวกันสำหรับ
`webserver-url` ที่คุณใช้เชื่อมต่อกับบริการ Web UI จาก
เบราว์เซอร์ของคุณ

```bash
BACKEND_ENDPOINT_TYPE=session
BACKEND_ENDPOINT=<webserver-url>
```

เรียกใช้คำสั่ง CLI ต่อไปนี้เพื่อเชื่อมต่อกับเซิร์ฟเวอร์ ป้อนอีเมลและ
รหัสผ่านที่คุณใช้เข้าสู่ระบบจากเบราว์เซอร์ของคุณ หากทุกอย่างเป็นไปด้วยดี คุณ
จะเห็นข้อความ `Login succeeded`

```shellsession
$ backend.ai login
User ID: myuser@test.com
Password:
✓ Login succeeded.
```

<a id="sshscp-connection-to-computation-session"></a>

## การเชื่อมต่อ SSH/SCP ไปยังเซสชันการคำนวณ

สร้างเซสชันการคำนวณจากเบราว์เซอร์โดยการเมานต์โฟลเดอร์ที่คุณต้องการ
คัดลอกข้อมูลไป คุณสามารถสร้างเซสชันโดยใช้ CLI ก็ได้ แต่เพื่อ
ความสะดวก ให้เราสมมติว่าคุณได้สร้างจากเบราว์เซอร์แล้ว จดจำ
ชื่อของเซสชันการคำนวณที่สร้างขึ้น ที่นี่เราสมมติว่าคือ
`ibnFmWim-session`

หากคุณเพียงต้องการ SSH ให้ดำเนินการคำสั่งต่อไปนี้:

```shellsession
$ backend.ai ssh ibnFmWim-session
∙ running a temporary sshd proxy at localhost:9922 ...
work@main1[ibnFmWim-session]:~$
```

หากคุณต้องการเรียกใช้คำสั่ง ssh อย่างชัดเจนด้วยคีย์ส่วนตัว SSH ของคุณเอง คุณ
จำเป็นต้องเรียกใช้คำสั่งต่อไปนี้ก่อนเพื่อเริ่มต้นบริการพร็อกซีในพื้นที่ที่
ถ่ายทอดการเชื่อมต่อจากเครื่องในพื้นที่ไปยังเซสชันการคำนวณ คุณสามารถ
ระบุพอร์ต (9922) ที่จะใช้บนเครื่องในพื้นที่ได้ด้วยตัวเลือก b

```shellsession
$ backend.ai app ibnFmWim-session sshd -b 9922
∙ A local proxy to the application "sshd" provided by the session "ibnFmWim-session" is available at:
tcp://127.0.0.1:9922
```

เปิดหน้าต่างเทอร์มินัลใหม่บนเครื่องในพื้นที่ของคุณ แล้วใช้คีย์ส่วนตัวของคีย์แพร์
ที่คุณลงทะเบียนไว้ใน[การจัดการคู่คีย์ SSH](my_account.md#user-ssh-keypair-management)
เพื่อ SSH ดังต่อไปนี้ เนื่องจากคุณเริ่มต้นพร็อกซี
ในพื้นที่บนพอร์ต 9922 ที่อยู่การเชื่อมต่อควรเป็น 127.0.0.1 และพอร์ต
ควรเป็น 9922 ใช้บัญชีผู้ใช้ `work` สำหรับการเชื่อมต่อ

```shellsession
$ ssh \
-o StrictHostKeyChecking=no \
-o UserKnownHostsFile=/dev/null \
-i ~/.ssh/id_ed25519 \
-p 9922 \
work@127.0.0.1
Warning: Permanently added '[127.0.0.1]:9922' (RSA) to the list of known hosts.
work@
```

ในทำนองเดียวกัน คุณสามารถใช้คำสั่ง `scp` เพื่อคัดลอกไฟล์ได้ ในกรณีนี้ คุณ
ควรคัดลอกไฟล์ไปยังโฟลเดอร์ที่เมานต์ภายในเซสชันการคำนวณ เพื่อ
รักษาไฟล์ไว้แม้หลังจากที่เซสชันสิ้นสุดลงแล้ว

```shellsession
$ scp \
-o StrictHostKeyChecking=no \
-o UserKnownHostsFile=/dev/null \
-i ~/.ssh/id_ed25519 \
-P 9922 \
test_file.xlsx work@127.0.0.1:/home/work/myfolder/
Warning: Permanently added '[127.0.0.1]:9922' (RSA) to the list of known hosts.
test_file.xlsx
```

เมื่องานทั้งหมดเสร็จสิ้นแล้ว กด `Ctrl-C` บนเทอร์มินัลแรกเพื่อ
ยกเลิกบริการพร็อกซีในพื้นที่
