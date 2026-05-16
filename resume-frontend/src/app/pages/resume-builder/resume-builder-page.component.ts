import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppStateService } from '../../services/app-state.service';

@Component({
  selector: 'app-resume-builder-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './resume-builder-page.component.html',
  styleUrls: ['./resume-builder-page.component.css']
})
export class ResumeBuilderPageComponent implements OnInit {
  constructor(public readonly state: AppStateService) {}

  ngOnInit(): void {
    this.state.loadResumes();
  }
}
