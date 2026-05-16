import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppStateService } from '../../services/app-state.service';

@Component({
  selector: 'app-job-match-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './job-match-page.component.html',
  styleUrls: ['./job-match-page.component.css']
})
export class JobMatchPageComponent implements OnInit {
  constructor(public readonly state: AppStateService) {}

  ngOnInit(): void {
    this.state.loadJobMatches();
  }
}
