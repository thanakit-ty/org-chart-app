import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { OrgNode } from '../org-node.model';

// สร้าง Interface สำหรับ Event ขอลบ
export interface DeleteEvent {
  node: OrgNode;
  parent: OrgNode | null;
}

@Component({
  selector: 'app-org-node',
  standalone: true,
  imports: [CommonModule, DragDropModule],
  templateUrl: './org-node.component.html',
  styleUrls: ['./org-node.component.scss']
})
export class OrgNodeComponent {
  @Input() node!: OrgNode;
  @Input() parentNode: OrgNode | null = null;
  
  // *** เปลี่ยน Output เป็นแบบส่งข้อมูล Node และ Parent ***
  @Output() requestDelete = new EventEmitter<DeleteEvent>();

  // ... (ฟังก์ชัน drop คงเดิม) ...
  drop(event: CdkDragDrop<OrgNode[]>) {
    if (event.previousContainer === event.container) {
       moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
       transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex);
       const movedItem = event.container.data[event.currentIndex];
       movedItem.level = this.node.level + 1;
    }
  }

  // เมื่อกดปุ่ม X ที่ตัวเอง -> ส่งเรื่องขอลบตัวเอง
  onDelete() {
    this.requestDelete.emit({
      node: this.node,
      parent: this.parentNode
    });
  }

  // เมื่อลูกส่งเรื่องขอลบมา -> ส่งต่อขึ้นไปให้ AppComponent (Bubbling)
  onChildRequestDelete(event: DeleteEvent) {
    this.requestDelete.emit(event);
  }
}