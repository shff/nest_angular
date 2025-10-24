import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HlmCardImports } from '../../../../libs/ui/ui-utils-helm/src';
import { HlmButtonImports } from '../../../../libs/ui/ui-button-helm/src';

@Component({
  standalone: true,
  selector: 'app-dashboard-page',
  imports: [CommonModule, RouterLink, ...HlmButtonImports, ...HlmCardImports],
  templateUrl: './dashboard.page.html',
})
export class DashboardPage {
  cards = [
    { title: 'Students', route: '/students', desc: 'Manage students' },
    { title: 'Teachers', route: '/teachers', desc: 'Manage teachers' },
    {
      title: 'Assignments',
      route: '/assignments',
      desc: 'Assign students to teachers',
    },
    { title: 'Lessons', route: '/lessons', desc: 'Manage lessons' },
  ];
}
