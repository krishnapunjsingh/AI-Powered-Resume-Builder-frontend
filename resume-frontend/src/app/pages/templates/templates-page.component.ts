import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TemplateResponse } from '../../models/app.models';
import { AppStateService } from '../../services/app-state.service';

@Component({
  selector: 'app-templates-page',
  imports: [CommonModule],
  templateUrl: './templates-page.component.html',
  styleUrls: ['./templates-page.component.css']
})
export class TemplatesPageComponent implements OnInit {
  constructor(public readonly state: AppStateService, private readonly router: Router) {}

  ngOnInit(): void {
    this.state.loadTemplates();
  }

  useForExport(template: TemplateResponse): void {
    this.state.selectTemplate(template);
    this.router.navigateByUrl('/exports');
  }
}
