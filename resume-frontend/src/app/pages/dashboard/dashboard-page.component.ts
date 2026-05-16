import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AppStateService } from '../../services/app-state.service';

@Component({
  selector: 'app-dashboard-page',
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard-page.component.html',
  styleUrls: ['./dashboard-page.component.css']
})
export class DashboardPageComponent implements OnInit {
  constructor(public readonly state: AppStateService) {}

  ngOnInit(): void {
    this.state.refreshWorkspace();
  }
}
