import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppStateService } from '../../services/app-state.service';

@Component({
  selector: 'app-account-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './account-page.component.html',
  styleUrls: ['./account-page.component.css']
})
export class AccountPageComponent implements OnInit {
  constructor(public readonly state: AppStateService) {}

  ngOnInit(): void {
    this.state.loadProfile();
    this.state.loadNotifications();
    this.state.loadQuota();
    this.state.loadExports();
  }
}
