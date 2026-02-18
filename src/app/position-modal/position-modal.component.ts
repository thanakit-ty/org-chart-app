import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; 

@Component({
  selector: 'app-position-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './position-modal.component.html',
  styleUrls: ['./position-modal.component.scss']
})
export class PositionModalComponent {
  @Input() isOpen = false; 
  @Output() close = new EventEmitter<void>(); 
  @Output() create = new EventEmitter<any>(); 

  formData = {
    name: '',
    nameThai: '',
    nameChinese: '',
    nameVietnamese: '',
    section: '',
    salaryType: 'Normal' 
  };

  sections = ['Management', 'IT Support', 'Human Resource', 'Finance', 'Marketing']; 

  onClose() {
    this.close.emit();
    this.resetForm();
  }

  onSubmit() {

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