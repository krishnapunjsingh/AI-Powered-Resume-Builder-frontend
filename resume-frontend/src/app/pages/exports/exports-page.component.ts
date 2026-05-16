import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppStateService } from '../../services/app-state.service';

@Component({
  selector: 'app-exports-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './exports-page.component.html',
  styleUrls: ['./exports-page.component.css']
})
export class ExportsPageComponent implements OnInit {
  constructor(public readonly state: AppStateService) {}

  ngOnInit(): void {
    this.state.loadResumes();
    this.state.loadTemplates();
    this.state.loadExports();
  }
}
