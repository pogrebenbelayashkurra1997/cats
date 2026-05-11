import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface Cat {
  id: number;
  name: string;
  age: number;
  breed: string;
  hair_length: number;
}

@Component({
  selector: 'app-cats',
  templateUrl: './cats.component.html',
  styleUrls: ['./cats.component.scss']
})
export class CatsComponent implements OnInit {
  cats: Cat[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadCats();
  }

  loadCats() {
    this.http.get<Cat[]>('http://localhost:8000/api/cats/').subscribe({
      next: (cats) => this.cats = cats,
      error: () => alert('Ошибка загрузки кошек')
    });
  }

  addCat() {
    const name = prompt('Имя кошки:');
    if (!name) return;
    const age = parseInt(prompt('Возраст:') || '0');
    const breed = prompt('Порода:') || '';
    const hair_length = parseInt(prompt('Длина шерсти:') || '5');

    this.http.post('http://localhost:8000/api/cats/', { name, age, breed, hair_length }).subscribe({
      next: () => this.loadCats(),
      error: () => alert('Ошибка добавления')
    });
  }

  editCat(cat: Cat) {
    const name = prompt('Имя кошки:', cat.name);
    if (!name) return;
    const age = parseInt(prompt('Возраст:', cat.age.toString()) || '0');
    const breed = prompt('Порода:', cat.breed) || '';
    const hair_length = parseInt(prompt('Длина шерсти:', cat.hair_length.toString()) || '5');

    this.http.put(`http://localhost:8000/api/cats/${cat.id}/`, { name, age, breed, hair_length }).subscribe({
      next: () => this.loadCats(),
      error: () => alert('Ошибка обновления')
    });
  }

  deleteCat(cat: Cat) {
    if (confirm(`Удалить ${cat.name}?`)) {
      this.http.delete(`http://localhost:8000/api/cats/${cat.id}/`).subscribe({
        next: () => this.loadCats(),
        error: () => alert('Ошибка удаления')
      });
    }
  }
}