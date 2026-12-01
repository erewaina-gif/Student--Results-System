// الخطوة 2: الكلاس مع الحماية Private Fields
class Student {
    #name;
    #grades;
    #attendance;
  
    constructor(name, g1, g2, g3, attendance) {
      if (typeof name !== "string" || name.trim() === "") {
        throw new Error("اسم الطالب لا يمكن أن يكون فارغاً");
      }
      this.#name = name.trim();
      this.grades = [g1, g2, g3];
      this.attendance = attendance;
    }
  
    #validateNumber(val, label) {
      const cleanVal = String(val).trim();
      if (cleanVal === "" || isNaN(cleanVal)) {
        throw new Error(`${label} لا يمكن أن يكون فارغاً أو غير رقمي`);
      }
      const num = Number(cleanVal);
      if (num < 0 || num > 100) {
        throw new Error(`${label} يجب أن يكون رقماً بين 0 و 100`);
      }
      return num;
    }
  
    set grades(arr) {
      if (!Array.isArray(arr) || arr.length !== 3) {
        throw new Error("يجب إدخال درجات ثلاث مواد");
      }
      this.#grades = arr.map((g, idx) => this.#validateNumber(g, `درجة المادة ${idx + 1}`));
    }
    get grades() {
      return [...this.#grades];
    }
  
    set attendance(val) {
      this.#attendance = this.#validateNumber(val, "نسبة الحضور");
    }
    get attendance() {
      return this.#attendance;
    }
  
    get name() {
      return this.#name;
    }
  
    get average() {
      return this.#grades.reduce((a, b) => a + b, 0) / this.#grades.length;
    }
  }
  
  // دالة تمنع تنفيذ أي HTML داخل الاسم (حماية XSS)
  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
  
  // الخطوة 3: DOM & Try/Catch
  const studentsList = [];
  const nameInput = document.getElementById('studentName');
  const g1Input = document.getElementById('grade1');
  const g2Input = document.getElementById('grade2');
  const g3Input = document.getElementById('grade3');
  const attInput = document.getElementById('attendance');
  const errorBox = document.getElementById('errorBox');
  const studentsListBox = document.getElementById('studentsListBox');
  const reportBox = document.getElementById('reportBox');
  const addBtn = document.getElementById('addBtn');
  const raafaBtn = document.getElementById('raafaBtn');
  
  if (addBtn) {
    addBtn.onclick = function () {
      if (errorBox) {
        errorBox.classList.add('d-none');
        errorBox.textContent = "";
      }
      try {
        const student = new Student(
          nameInput ? nameInput.value : "",
          g1Input ? g1Input.value : "",
          g2Input ? g2Input.value : "",
          g3Input ? g3Input.value : "",
          attInput ? attInput.value : ""
        );
        studentsList.push(student);
        displayStudents();
        if (nameInput) nameInput.value = "";
        if (g1Input) g1Input.value = "";
        if (g2Input) g2Input.value = "";
        if (g3Input) g3Input.value = "";
        if (attInput) attInput.value = "";
      } catch (error) {
        if (errorBox) {
          errorBox.textContent = error.message;
          errorBox.classList.remove('d-none');
        }
      }
    };
  }
  
  function displayStudents() {
    if (!studentsListBox) return;
  
    if (studentsList.length === 0) {
      studentsListBox.textContent = "لم يتم إضافة أي طلاب بعد";
      return;
    }
    studentsListBox.innerHTML = studentsList.map(s =>
      `<div class="alert alert-info p-2">👨‍🎓 ${escapeHTML(s.name)} - المتوسط: ${s.average.toFixed(2)}</div>`
    ).join("");
  }
  
  // الخطوة 4: لجنة الرأفة Filter + Map + Reduce
  if (raafaBtn) {
    raafaBtn.onclick = function () {
      if (!reportBox) return;
  
      const failedStudents = studentsList.filter(s => s.average >= 40 && s.average <= 49);
  
      if (failedStudents.length === 0) {
        reportBox.innerHTML = `<p class="text-success fw-bold">لا يوجد طلاب متعثرين يحتاجون للرأفة</p>`;
        return;
      }
  
      const afterRaafa = failedStudents.map(s => s.average + 5);
      const total = afterRaafa.reduce((sum, avg) => sum + avg, 0);
      const generalAvg = total / afterRaafa.length;
  
      reportBox.innerHTML = `
        <div class="alert alert-success">
          <p><strong>عدد الطلاب المتعثرين:</strong> ${failedStudents.length}</p>
          <p><strong>أسماؤهم:</strong> ${failedStudents.map(s => escapeHTML(s.name)).join(' - ')}</p>
          <p><strong>المتوسط العام بعد الرأفة:</strong> ${generalAvg.toFixed(2)}</p>
        </div>
      `;
    };
  }