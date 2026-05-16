import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppStateService } from '../../services/app-state.service';

@Component({
  selector: 'app-ai-content-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './ai-content-page.component.html',
  styleUrls: ['./ai-content-page.component.css']
})
export class AiContentPageComponent implements OnInit {
  constructor(public readonly state: AppStateService) {}

  ngOnInit(): void {
    this.state.loadQuota();
    this.state.loadAiHistory();
  }
}
