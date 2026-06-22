import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { WarehouseShelf } from '../models';

@Injectable({
  providedIn: 'root'
})
export class WarehouseService {
  private shelvesSubject = new BehaviorSubject<WarehouseShelf[]>([]);
  public shelves$: Observable<WarehouseShelf[]> = this.shelvesSubject.asObservable();

  constructor() {
    this.initMockShelves();
  }

  private initMockShelves() {
    const data: WarehouseShelf[] = [
      { id: 'R-A1', name: 'رف أ-1', branchName: 'فرع القاهرة الرئيسي', regionName: 'مدينة نصر', maxCapacity: 50, currentCount: 12 },
      { id: 'R-A2', name: 'رف أ-2', branchName: 'فرع القاهرة الرئيسي', regionName: 'مصر الجديدة', maxCapacity: 50, currentCount: 8 },
      { id: 'R-B1', name: 'رف ب-1', branchName: 'فرع القاهرة الرئيسي', regionName: 'التجمع الخامس', maxCapacity: 40, currentCount: 15 },
      { id: 'R-B2', name: 'رف ب-2', branchName: 'فرع الجيزة', regionName: 'المهندسين', maxCapacity: 40, currentCount: 19 },
      { id: 'R-C1', name: 'رف ج-1', branchName: 'فرع الإسكندرية', regionName: 'سموحة', maxCapacity: 60, currentCount: 5 },
      { id: 'R-C2', name: 'رف ج-2', branchName: 'فرع الإسكندرية', regionName: 'سيدي بشر', maxCapacity: 60, currentCount: 22 }
    ];
    this.shelvesSubject.next(data);
  }

  getShelves(): Observable<WarehouseShelf[]> {
    return this.shelves$;
  }

  addShelf(shelf: WarehouseShelf): void {
    const list = this.shelvesSubject.value;
    this.shelvesSubject.next([...list, shelf]);
  }

  updateShelfCapacity(id: string, currentCount: number): void {
    const list = this.shelvesSubject.value.map(s => {
      if (s.id === id) {
        return { ...s, currentCount: Math.min(s.maxCapacity, currentCount) };
      }
      return s;
    });
    this.shelvesSubject.next(list);
  }
}
