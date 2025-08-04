// src/app/components/search-bar/search-bar.component.ts
import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.css']
})
export class SearchBarComponent implements OnInit {
  @Output() searchQuery = new EventEmitter<string>();
  @Output() clearSearch = new EventEmitter<void>();

  searchControl = new FormControl('');

  ngOnInit(): void {
    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe((query: string | null) => {
      if (query && query.trim()) {
        this.searchQuery.emit(query.trim());
      } else {
        this.clearSearch.emit();
      }
    });
  }

  onClear(): void {
    this.searchControl.setValue('');
    this.clearSearch.emit();
  }
}
