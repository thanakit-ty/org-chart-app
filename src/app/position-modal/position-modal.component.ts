import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // จำเป็นสำหรับรับค่า input

@Component({
  selector: 'app-position-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './position-modal.component.html',
  styleUrls: ['./position-modal.component.scss']
})
export class PositionModalComponent {
  @Input() isOpen = false; // รับค่าเปิด/ปิด
  @Output() close = new EventEmitter<void>(); // ส่ง event ปิด
  @Output() create = new EventEmitter<any>(); // ส่ง event ข้อมูลกลับไปบันทึก

  // ตัวแปรสำหรับรับค่าจากฟอร์ม
  formData = {
    name: '',
    nameThai: '',
    nameChinese: '',
    nameVietnamese: '',
    section: '',
    salaryType: 'Normal' // ค่าเริ่มต้น
  };

  sections = ['Management', 'IT Support', 'Human Resource', 'Finance', 'Marketing']; // Mock ข้อมูลแผนก

  onClose() {
    this.close.emit();
    this.resetForm();
  }

  onSubmit() {
    // ส่งข้อมูลกลับไปที่ App Component
    if (this.formData.name) {
      this.create.emit({ ...this.formData });
      this.onClose();
    } else {
      alert('Please enter Name');
    }
  }

  resetForm() {
    this.formData = {
      name: '',
      nameThai: '',
      nameChinese: '',
      nameVietnamese: '',
      section: '',
      salaryType: 'Normal'
    };
  }
}