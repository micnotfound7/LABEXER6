import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { TaskService } from '../services/task.service';
import { Task } from '../models/task.model';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tasks.component.html',
  styleUrls: ['./tasks.component.css']
})
export class TasksComponent implements OnInit {
  private readonly storageKey = 'tasks';
  private readonly minimumLoadingMs = 2000;
  private loadingStartedAt = 0;

  readonly tasks = signal<Task[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  constructor(private readonly taskService: TaskService) {}

  ngOnInit(): void {
    const savedTasks = this.loadSavedTasks();

    if (savedTasks.length > 0) {
      this.tasks.set(savedTasks);
    }

    this.fetchTasks();
  }

  private fetchTasks(): void {
    this.loadingStartedAt = Date.now();
    this.loading.set(true);
    this.error.set('');

    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks.set(tasks);
        this.saveTasks(tasks);
        this.completeLoading(() => this.loading.set(false));
      },
      error: () => {
        this.tasks.set([]);
        this.error.set('Failed to load tasks.');
        this.completeLoading(() => this.loading.set(false));
      }
    });
  }

  private completeLoading(callback: () => void): void {
    const elapsed = Date.now() - this.loadingStartedAt;
    const remaining = Math.max(0, this.minimumLoadingMs - elapsed);

    if (remaining > 0) {
      setTimeout(callback, remaining);
    } else {
      callback();
    }
  }

  private loadSavedTasks(): Task[] {
    const raw = localStorage.getItem(this.storageKey);

    if (!raw) {
      return [];
    }

    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed as Task[] : [];
    } catch {
      console.warn('TasksComponent: saved tasks are malformed, ignoring local cache.');
      return [];
    }
  }

  private saveTasks(tasks: Task[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(tasks));
  }
}
