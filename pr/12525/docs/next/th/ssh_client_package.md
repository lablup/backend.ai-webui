---
navTitle: เชื่อมต่อ SSH ด้วยแพ็กเกจไคลเอนต์
---

<a id="establish-ssh-connection-with-backendai-client-package"></a>

# เชื่อมต่อ SSH ด้วยแพ็กเกจไคลเอนต์

บนคอมพิวเตอร์ที่ไม่มีเบราว์เซอร์ เช่น เซิร์ฟเวอร์ เชื่อมต่อกับเซสชันได้ด้วยไคลเอนต์บรรทัดคำสั่งของ Backend.AI หากมีเบราว์เซอร์ [แอป **SSH / SFTP**](sftp_to_container.md#ssh-sftp-container) จะง่ายกว่า

<a id="prepare-backendai-client-package"></a>

## ติดตั้งไคลเอนต์

ไคลเอนต์ต้องเป็นเวอร์ชันเดียวกับเซิร์ฟเวอร์ หากต้องการดูเวอร์ชัน ให้คลิกชื่อของคุณที่มุมขวาบนของ WebUI แล้วคลิก **เกี่ยวกับ Backend.AI** ใช้ตัวเลขหลัง **Backend.AI Cluster** ไม่ใช่ตัวเลขของ Web UI

<a id="prepare-directly-from-host-with-a-python-virtual-environment"></a>

### ติดตั้งด้วย pip

ไคลเอนต์ปัจจุบันต้องใช้ Python 3.13 และยังใช้กับ Python เวอร์ชันที่ใหม่กว่านี้ไม่ได้ สำหรับไคลเอนต์เวอร์ชันอื่น ดู[เอกสารของไคลเอนต์](https://client-py.docs.backend.ai) หากเซิร์ฟเวอร์เก่ากว่า ให้แทนที่ `python3.13` ด้านล่างด้วยเวอร์ชัน Python ที่ไคลเอนต์ของเซิร์ฟเวอร์นั้นต้องใช้

```bash
export VERSION="<เวอร์ชันของเซิร์ฟเวอร์>"
python3.13 -m venv .venv
source .venv/bin/activate
pip install -U pip
pip install "backend.ai-client==${VERSION}"
backend.ai --help
```

เมนูผู้ใช้ของ WebUI มี **ดาวน์โหลด** เว้นแต่ผู้ดูแลระบบจะปิดไว้ แท็บ **CLI** จะแสดงคำสั่งติดตั้งโดยใส่เวอร์ชันไว้ให้แล้ว ส่วนบรรทัด `export` ที่อยู่ใต้คำสั่งติดตั้งในแท็บนั้นใช้เข้าสู่ระบบด้วย access key หากทำตามขั้นตอนในหน้านี้ ให้ข้ามบรรทัดเหล่านั้น

แท็บนี้ยังมีไคลเอนต์แบบไฟล์เดียวที่ไม่ต้องใช้ Python สำหรับ Linux และ Mac ที่ใช้ Apple Silicon ไฟล์นี้มักเป็นเวอร์ชันใหม่ที่สุด จึงควรตรวจสอบว่าเข้ากับเซิร์ฟเวอร์ของคุณ ให้กำหนดให้ไฟล์รันได้ด้วย `chmod +x` แล้วรันไฟล์นี้แทน `backend.ai`

<a id="prepare-with-docker-image"></a>

### รันด้วย Docker

โดยปกติให้[ติดตั้งไคลเอนต์ด้วย pip](#prepare-directly-from-host-with-a-python-virtual-environment) อิมเมจนี้มีเฉพาะบางเวอร์ชัน หาก Docker แจ้งว่าไม่พบอิมเมจ ให้ติดตั้งด้วย pip

```bash
export VERSION="<เวอร์ชันของเซิร์ฟเวอร์>"
docker run --rm -it "lablup/backend.ai-client:${VERSION}" bash
```

ให้ทำขั้นตอนด้านล่างภายในคอนเทนเนอร์ เมื่อออกจากคอนเทนเนอร์ ระบบจะลบคอนเทนเนอร์พร้อมไฟล์ในนั้น [คำสั่ง SSH และ SCP ของคุณเอง](#use-your-own-ssh-and-scp-commands)เข้าถึงทันเนลในคอนเทนเนอร์ไม่ได้ หากจะใช้คำสั่งเหล่านั้น ให้ติดตั้งไคลเอนต์ด้วย pip

<a id="setting-up-server-connection-for-cli"></a>

## เข้าสู่ระบบ

1. สร้างไฟล์ชื่อ `.env` ในโฟลเดอร์ที่จะรันไคลเอนต์ ใช้ที่อยู่เดียวกับที่เปิด WebUI ในเบราว์เซอร์ โดยไม่รวมพาธที่ต่อท้าย เช่น `https://webui.example.com`

   ```bash
   BACKEND_ENDPOINT_TYPE=session
   BACKEND_ENDPOINT="<ที่อยู่ของ WebUI>"
   ```

2. เข้าสู่ระบบด้วยที่อยู่อีเมลและรหัสผ่านที่ใช้ใน WebUI

   ```shellsession
   $ backend.ai login
   User ID: user@example.com
   Password:
   ✓ Login succeeded.
   ```

<a id="sshscp-connection-to-computation-session"></a>

## เชื่อมต่อกับเซสชัน

ต้องใช้ชื่อของเซสชันที่กำลังทำงาน ในตัวอย่างต่อไปนี้คือ `my-session` ดูชื่อได้ในหน้า **เซสชัน** หากต้องการเก็บไฟล์ที่คัดลอก ให้เริ่มเซสชันพร้อม[โฟลเดอร์ที่เมานต์ไว้](sessions_all.md#data-and-storage)

หากต้องการเปิดเชลล์ในเซสชัน ให้รันคำสั่งนี้ ใช้ได้แม้ไม่ได้ลงทะเบียนคีย์

```bash
backend.ai ssh my-session
```

หากลงทะเบียนคีย์สาธารณะไว้ใน[การตั้งค่าผู้ใช้](my_account.md#user-ssh-keypair-management)แล้ว ให้เพิ่มพาธของคีย์ส่วนตัว

```bash
backend.ai ssh my-session -i ~/.ssh/id_ed25519
```

<a id="use-your-own-ssh-and-scp-commands"></a>

### ใช้คำสั่ง SSH และ SCP ของคุณเอง

คีย์ส่วนตัวต้องเป็นคู่กับคีย์สาธารณะที่ลงทะเบียนไว้ใน[การตั้งค่าผู้ใช้](my_account.md#user-ssh-keypair-management) ลงทะเบียนคีย์ก่อนเริ่มเซสชัน

1. เปิดอุโมงค์ไปยังเซสชันที่พอร์ต 9922 ของคอมพิวเตอร์ แล้วปล่อยให้ทำงานต่อไป

   ```bash
   backend.ai app my-session sshd -b 9922
   ```

2. ในเทอร์มินัลอีกหน้าต่างหนึ่ง เชื่อมต่อกับพอร์ตนั้นด้วยผู้ใช้ `work`

   ```bash
   ssh -i ~/.ssh/id_ed25519 -p 9922 \
     -o StrictHostKeyChecking=no \
     -o UserKnownHostsFile=/dev/null \
     work@127.0.0.1
   ```

3. หากต้องการคัดลอกไฟล์ไปยังโฟลเดอร์ที่เมานต์ไว้ ให้ใช้ `scp` กับพอร์ตเดียวกัน โดยแทนที่ `myfolder` ด้วยชื่อโฟลเดอร์ของคุณ

   ```bash
   scp -i ~/.ssh/id_ed25519 -P 9922 \
     -o StrictHostKeyChecking=no \
     -o UserKnownHostsFile=/dev/null \
     test_file.xlsx work@127.0.0.1:/home/work/myfolder/
   ```

4. เมื่อใช้เสร็จแล้ว กด `Ctrl+C` ในเทอร์มินัลแรกเพื่อปิดอุโมงค์
