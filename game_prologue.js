class ApartmentCamera {
    constructor() {
        // ОШИБКА 1: Не хватает знака "=" после this.rooms
        this.rooms = { // БЫЛО: this.rooms {
            'parents-bedroom': {x:0, y:0, name: 'Спальня родителей'}, // Опечатка в "Спальня"
            'bathroom': {x:1, y:0, name: 'Ванная'},
            'kitchen': {x:2, y:1, name: 'Кухня'},
            'living': {x:1, y:1, name: 'Гостиная'},
            'my-bedroom': {x:0, y:1, name: 'Моя спальня'}
        };
        
        // ОШИБКА 2: Не объявлены переменные, которые используются в методах
        this.currentRoom = 'living'; // Текущая комната
        this.map = document.querySelector('.map'); // Карта
        this.overlay = document.querySelector('.room-overlay'); // Затемнение
        
        // ОШИБКА 3: Не вызван init() в конструкторе
        this.init(); // Добавляем вызов инициализации
    }

    init() {
        // Проверяем, что элементы существуют перед добавлением обработчиков
        if (!this.map || !this.overlay) {
            console.error('Не найдены необходимые элементы!');
            return;
        }
        
        // Добавляем обработчики на двери
        document.querySelectorAll('.door').forEach(door => {
            door.addEventListener('click', (e) => {
                e.stopPropagation();
                const targetRoom = door.dataset.target;
                this.switchToRoom(targetRoom);
            });
        });
        
        // Устанавливаем начальную позицию
        this.centerOnRoom('living');
    }

    centerOnRoom(roomId) {
        const room = this.rooms[roomId];
        if (!room) {
            console.error(`Комната ${roomId} не найдена`);
            return;
        }

        // ОШИБКА 4: Не двигается карта
        const offsetX = -room.x * 100;
        const offsetY = -room.y * 100;
        
        // Добавляем движение карты
        if (this.map) {
            this.map.style.transform = `translate(${offsetX}vw, ${offsetY}vh)`;
        }

        // Обновляем активный класс у комнат
        document.querySelectorAll('.room').forEach(room => {
            room.classList.remove('active');
        });
        
        const targetRoomElement = document.getElementById(`room-${roomId}`);
        if (targetRoomElement) {
            targetRoomElement.classList.add('active');
        } else {
            console.error(`Элемент room-${roomId} не найден`);
        }

        this.currentRoom = roomId;
        
        // ОШИБКА 5: Не обновляется название комнаты в интерфейсе
        const roomNameDisplay = document.querySelector('.room-name');
        if (roomNameDisplay) {
            roomNameDisplay.textContent = room.name;
        }
    }

    switchToRoom(targetRoom) {
        if (targetRoom === this.currentRoom) return;
        
        // Проверяем существование overlay
        if (!this.overlay) {
            console.error('Overlay не найден');
            return;
        }
        
        // Активируем затемнение
        this.overlay.classList.add('active');
        
        // Добавляем эффект перехода текущей комнате
        const currentRoomElement = document.getElementById(`room-${this.currentRoom}`);
        if (currentRoomElement) {
            currentRoomElement.classList.add('transition');
        }
        
        // Ждем немного для эффекта
        setTimeout(() => {
            // Центрируем камеру на новой комнате
            this.centerOnRoom(targetRoom);
            
            // Убираем эффекты
            setTimeout(() => {
                if (this.overlay) {
                    this.overlay.classList.remove('active');
                }
                document.querySelectorAll('.room').forEach(room => {
                    room.classList.remove('transition');
                });
            }, 300);
            
        }, 300);
    }

    enterRoomWithEffect(roomId) {
        const room = document.getElementById(`room-${roomId}`);
        if (!room) return;
        
        room.style.transform = 'scale(0.95)';
        room.style.opacity = '0.5';
        
        setTimeout(() => {
            room.style.transition = 'all 0.4s ease';
            room.style.transform = 'scale(1)';
            room.style.opacity = '1';
        }, 50);
    }
}

// Инициализация после загрузки страницы
document.addEventListener('DOMContentLoaded', () => {
    try {
        const apartment = new ApartmentCamera();
        console.log('ApartmentCamera успешно инициализирован!');
    } catch (error) {
        console.error('Ошибка при инициализации:', error);
    }
});