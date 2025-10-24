import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet } from '@angular/router';
import {
  HlmSidebarWrapper,
  HlmSidebar,
  HlmSidebarHeader,
  HlmSidebarContent,
  HlmSidebarGroup,
  HlmSidebarGroupLabel,
  HlmSidebarGroupContent,
  HlmSidebarMenu,
  HlmSidebarMenuItem,
  HlmSidebarMenuButton,
  HlmSidebarInset,
  HlmSidebarTrigger,
  HlmSidebarFooter,
} from '../../libs/ui/ui-sidebar-helm/src';

@Component({
  selector: 'app-root',
  imports: [
    CommonModule,
    RouterLink,
    RouterOutlet,
    HlmSidebarWrapper,
    HlmSidebar,
    HlmSidebarHeader,
    HlmSidebarContent,
    HlmSidebarGroup,
    HlmSidebarGroupLabel,
    HlmSidebarGroupContent,
    HlmSidebarMenu,
    HlmSidebarMenuItem,
    HlmSidebarMenuButton,
    HlmSidebarInset,
    HlmSidebarTrigger,
    HlmSidebarFooter,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'Sirius - Learning Management System';

  menuItems = [
    { label: 'Dashboard', route: '/dashboard' },
    { label: 'Students', route: '/students' },
    { label: 'Teachers', route: '/teachers' },
    { label: 'Assignments', route: '/assignments' },
    { label: 'Lessons', route: '/lessons' },
  ];
}
