# mason_panel.py - Плавающая панель с иконками
import sys
import json
import webbrowser
import subprocess
import os
from datetime import datetime
from pathlib import Path

from PyQt5.QtWidgets import *
from PyQt5.QtCore import *
from PyQt5.QtGui import *

class FloatingPanel(QWidget):
    """Плавающая панель, появляющаяся по горячей клавише"""
    
    def __init__(self):
        super().__init__()
        self.setWindowFlags(
            Qt.FramelessWindowHint |  # Без рамки
            Qt.WindowStaysOnTopHint |  # Поверх всех окон
            Qt.Tool  # Не показывать в панели задач
        )
        self.setAttribute(Qt.WA_TranslucentBackground)  # Прозрачный фон
        
        self.commands = []
        self.load_commands()
        self.setup_ui()
        
        # Центрируем окно
        self.center_window()
        
    def load_commands(self):
        """Загрузка команд из файла"""
        self.commands_file = Path.home() / "mason_panel_commands.json"
        
        # Команды по умолчанию
        self.commands = [
            {
                "name": "YouTube",
                "icon": "▶️",
                "type": "url",
                "value": "https://youtube.com",
                "color": "#FF0000"
            },
            {
                "name": "Браузер",
                "icon": "🌐",
                "type": "url",
                "value": "https://google.com",
                "color": "#4285F4"
            },
            {
                "name": "Калькулятор",
                "icon": "🧮",
                "type": "program",
                "value": "calc.exe",
                "color": "#2ECC71"
            },
            {
                "name": "Блокнот",
                "icon": "📝",
                "type": "program",
                "value": "notepad.exe",
                "color": "#F39C12"
            },
            {
                "name": "Почта",
                "icon": "📧",
                "type": "url",
                "value": "https://mail.google.com",
                "color": "#EA4335"
            },
            {
                "name": "Календарь",
                "icon": "📅",
                "type": "url",
                "value": "https://calendar.google.com",
                "color": "#34A853"
            },
            {
                "name": "Время",
                "icon": "🕐",
                "type": "time",
                "value": "",
                "color": "#9B59B6"
            },
            {
                "name": "Помощь",
                "icon": "❓",
                "type": "help",
                "value": "",
                "color": "#95A5A6"
            }
        ]
        
        # Загружаем сохраненные команды
        if self.commands_file.exists():
            try:
                with open(self.commands_file, 'r', encoding='utf-8') as f:
                    saved = json.load(f)
                    if saved:  # Если есть сохраненные команды
                        self.commands = saved
            except:
                pass
    
    def save_commands(self):
        """Сохранение команд"""
        try:
            with open(self.commands_file, 'w', encoding='utf-8') as f:
                json.dump(self.commands, f, ensure_ascii=False, indent=4)
        except:
            pass
    
    def setup_ui(self):
        """Создание интерфейса панели"""
        # Основной контейнер с закругленными углами
        main_layout = QVBoxLayout()
        main_layout.setContentsMargins(20, 20, 20, 20)
        
        # Заголовок
        title = QLabel("🚀 МЕЙСОН - Быстрый запуск")
        title.setStyleSheet("""
            QLabel {
                color: white;
                font-size: 18px;
                font-weight: bold;
                padding: 10px;
                background-color: rgba(52, 152, 219, 180);
                border-radius: 8px;
            }
        """)
        title.setAlignment(Qt.AlignCenter)
        main_layout.addWidget(title)
        
        # Сетка с иконками
        grid_widget = QWidget()
        grid_widget.setStyleSheet("""
            QWidget {
                background-color: rgba(255, 255, 255, 220);
                border-radius: 10px;
                padding: 10px;
            }
        """)
        grid_layout = QGridLayout(grid_widget)
        
        # Создаем кнопки для каждой команды
        row, col = 0, 0
        max_cols = 4  # 4 кнопки в ряд
        
        for cmd in self.commands:
            btn = self.create_command_button(cmd)
            grid_layout.addWidget(btn, row, col)
            
            col += 1
            if col >= max_cols:
                col = 0
                row += 1
        
        main_layout.addWidget(grid_widget)
        
        # Подсказка
        hint = QLabel("Нажмите Esc для закрытия")
        hint.setStyleSheet("""
            QLabel {
                color: rgba(255, 255, 255, 180);
                font-size: 12px;
                padding: 5px;
            }
        """)
        hint.setAlignment(Qt.AlignCenter)
        main_layout.addWidget(hint)
        
        self.setLayout(main_layout)
        
        # Устанавливаем фиксированный размер
        self.setFixedSize(500, 350)
    
    def create_command_button(self, cmd):
        """Создание кнопки для команды"""
        btn = QPushButton(f"{cmd['icon']}\n{cmd['name']}")
        btn.setStyleSheet(f"""
            QPushButton {{
                background-color: {cmd['color']};
                color: white;
                border: none;
                border-radius: 8px;
                padding: 12px;
                font-size: 14px;
                font-weight: bold;
                min-width: 90px;
                min-height: 70px;
            }}
            QPushButton:hover {{
                background-color: {self.lighten_color(cmd['color'])};
                border: 2px solid white;
            }}
            QPushButton:pressed {{
                background-color: {self.darken_color(cmd['color'])};
            }}
        """)
        
        # Сохраняем данные команды в кнопке
        btn.cmd_data = cmd
        btn.clicked.connect(self.on_button_clicked)
        
        return btn
    
    def lighten_color(self, color):
        """Осветление цвета для эффекта наведения"""
        if color.startswith('#'):
            # Просто возвращаем тот же цвет с прозрачностью
            return color + 'CC'
        return color
    
    def darken_color(self, color):
        """Затемнение цвета для эффекта нажатия"""
        if color.startswith('#'):
            return color + 'AA'
        return color
    
    def on_button_clicked(self):
        """Обработка нажатия на кнопку"""
        btn = self.sender()
        cmd = btn.cmd_data
        
        # Выполняем команду
        self.execute_command(cmd)
        
        # Закрываем панель
        self.hide()
    
    def execute_command(self, cmd):
        """Выполнение команды"""
        cmd_type = cmd.get('type')
        value = cmd.get('value', '')
        
        try:
            if cmd_type == 'url':
                webbrowser.open(value)
            elif cmd_type == 'program':
                subprocess.Popen(value, shell=True)
            elif cmd_type == 'time':
                current_time = datetime.now().strftime("%H:%M:%S")
                self.show_notification(f"🕐 Текущее время: {current_time}")
            elif cmd_type == 'help':
                self.show_notification("Мейсон - панель быстрого запуска\nНажмите Ctrl+M для вызова")
        except Exception as e:
            self.show_notification(f"❌ Ошибка: {e}")
    
    def show_notification(self, message):
        """Показать уведомление"""
        msg = QMessageBox(self)
        msg.setWindowTitle("Мейсон")
        msg.setText(message)
        msg.setIcon(QMessageBox.Information)
        msg.setStandardButtons(QMessageBox.Ok)
        msg.setWindowFlags(Qt.FramelessWindowHint | Qt.WindowStaysOnTopHint)
        msg.setStyleSheet("""
            QMessageBox {
                background-color: white;
            }
            QLabel {
                color: #2c3e50;
                font-size: 14px;
                padding: 10px;
            }
            QPushButton {
                background-color: #3498db;
                color: white;
                padding: 5px 15px;
                border-radius: 3px;
                font-weight: bold;
            }
        """)
        msg.exec_()
    
    def center_window(self):
        """Центрирование окна на экране"""
        screen = QApplication.desktop().screenGeometry()
        x = (screen.width() - self.width()) // 2
        y = (screen.height() - self.height()) // 2
        self.move(x, y)
    
    def keyPressEvent(self, event):
        """Обработка нажатия клавиш"""
        if event.key() == Qt.Key_Escape:
            self.hide()

class MainWindow(QMainWindow):
    """Главное окно для управления сценариями"""
    
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Мейсон - Управление сценариями")
        self.setGeometry(300, 300, 700, 500)
        
        # Панель быстрого запуска
        self.panel = FloatingPanel()
        
        # Настройка горячей клавиши
        self.setup_hotkey()
        
        # Интерфейс
        self.setup_ui()
        self.setup_tray()
        
        # Обновление списка команд
        self.update_commands_list()
    
    def setup_ui(self):
        """Создание интерфейса управления"""
        central = QWidget()
        self.setCentralWidget(central)
        layout = QVBoxLayout()
        
        # Заголовок
        title = QLabel("🎯 УПРАВЛЕНИЕ СЦЕНАРИЯМИ МЕЙСОН")
        title.setStyleSheet("""
            font-size: 20px;
            font-weight: bold;
            color: white;
            background: qlineargradient(x1:0, y1:0, x2:1, y2:0,
                stop:0 #3498db, stop:1 #9b59b6);
            padding: 15px;
            border-radius: 5px;
        """)
        title.setAlignment(Qt.AlignCenter)
        layout.addWidget(title)
        
        # Информация
        info = QLabel("⚡ Нажмите Ctrl+M для вызова панели быстрого запуска")
        info.setStyleSheet("""
            background-color: #e8f4f8;
            color: #2980b9;
            padding: 10px;
            border-radius: 5px;
            font-weight: bold;
        """)
        info.setAlignment(Qt.AlignCenter)
        layout.addWidget(info)
        
        # Список сценариев
        list_label = QLabel("📋 Список сценариев:")
        list_label.setStyleSheet("font-weight: bold; font-size: 14px; margin-top: 10px;")
        layout.addWidget(list_label)
        
        self.commands_list = QListWidget()
        self.commands_list.setMinimumHeight(200)
        self.commands_list.setStyleSheet("""
            QListWidget {
                border: 2px solid #bdc3c7;
                border-radius: 5px;
                padding: 5px;
            }
            QListWidget::item {
                padding: 8px;
                border-bottom: 1px solid #ecf0f1;
            }
            QListWidget::item:selected {
                background-color: #3498db;
                color: white;
            }
        """)
        layout.addWidget(self.commands_list)
        
        # Кнопки управления
        btn_layout = QHBoxLayout()
        
        add_btn = QPushButton("➕ Добавить сценарий")
        add_btn.clicked.connect(self.add_command)
        add_btn.setStyleSheet("""
            QPushButton {
                background-color: #27ae60;
                color: white;
                padding: 10px;
                border-radius: 3px;
                font-weight: bold;
            }
            QPushButton:hover { background-color: #2ecc71; }
        """)
        btn_layout.addWidget(add_btn)
        
        edit_btn = QPushButton("✏️ Редактировать")
        edit_btn.clicked.connect(self.edit_command)
        edit_btn.setStyleSheet("""
            QPushButton {
                background-color: #f39c12;
                color: white;
                padding: 10px;
                border-radius: 3px;
                font-weight: bold;
            }
            QPushButton:hover { background-color: #f1c40f; }
        """)
        btn_layout.addWidget(edit_btn)
        
        del_btn = QPushButton("🗑️ Удалить")
        del_btn.clicked.connect(self.delete_command)
        del_btn.setStyleSheet("""
            QPushButton {
                background-color: #e74c3c;
                color: white;
                padding: 10px;
                border-radius: 3px;
                font-weight: bold;
            }
            QPushButton:hover { background-color: #c0392b; }
        """)
        btn_layout.addWidget(del_btn)
        
        layout.addLayout(btn_layout)
        
        # Автозагрузка
        self.autostart = QCheckBox("🚀 Запускать с системой")
        self.autostart.stateChanged.connect(self.toggle_autostart)
        layout.addWidget(self.autostart)
        
        central.setLayout(layout)
    
    def setup_tray(self):
        """Системный трей"""
        self.tray = QSystemTrayIcon(self)
        icon = self.style().standardIcon(self.style().SP_ComputerIcon)
        self.tray.setIcon(icon)
        self.tray.setToolTip("Мейсон - Панель быстрого запуска")
        
        menu = QMenu()
        show_action = menu.addAction("📂 Показать окно")
        show_action.triggered.connect(self.show_window)
        
        menu.addSeparator()
        
        panel_action = menu.addAction("🚀 Показать панель (Ctrl+M)")
        panel_action.triggered.connect(self.show_panel)
        
        menu.addSeparator()
        
        exit_action = menu.addAction("🚪 Выход")
        exit_action.triggered.connect(self.close)
        
        self.tray.setContextMenu(menu)
        self.tray.activated.connect(self.tray_activated)
        self.tray.show()
        
        # Приветственное сообщение
        QTimer.singleShot(1000, lambda: self.tray.showMessage(
            "Мейсон запущен",
            "Нажмите Ctrl+M для вызова панели быстрого запуска",
            QSystemTrayIcon.Information,
            3000
        ))
    
    def setup_hotkey(self):
        """Настройка горячей клавиши"""
        try:
            import keyboard
            keyboard.add_hotkey('ctrl+m', self.show_panel)
        except:
            pass
    
    def show_window(self):
        """Показать главное окно"""
        self.show()
        self.raise_()
        self.activateWindow()
    
    def show_panel(self):
        """Показать плавающую панель"""
        self.panel.show()
        self.panel.raise_()
        self.panel.activateWindow()
    
    def tray_activated(self, reason):
        if reason == QSystemTrayIcon.DoubleClick:
            self.show_window()
    
    def update_commands_list(self):
        """Обновление списка команд в интерфейсе"""
        self.commands_list.clear()
        for cmd in self.panel.commands:
            item_text = f"{cmd['icon']} {cmd['name']} → {cmd['type']}: {cmd['value']}"
            item = QListWidgetItem(item_text)
            item.setData(Qt.UserRole, cmd)
            self.commands_list.addItem(item)
    
    def add_command(self):
        """Добавление новой команды"""
        dialog = QDialog(self)
        dialog.setWindowTitle("Новый сценарий")
        dialog.setFixedSize(500, 400)
        
        layout = QVBoxLayout()
        
        # Название
        layout.addWidget(QLabel("Название:"))
        name_edit = QLineEdit()
        name_edit.setPlaceholderText("например: YouTube")
        layout.addWidget(name_edit)
        
        # Иконка
        layout.addWidget(QLabel("Иконка (один символ):"))
        icon_edit = QLineEdit()
        icon_edit.setPlaceholderText("например: ▶️, 🌐, 📧")
        icon_edit.setMaxLength(2)
        layout.addWidget(icon_edit)
        
        # Тип
        layout.addWidget(QLabel("Тип действия:"))
        type_combo = QComboBox()
        type_combo.addItems(["url", "program", "time", "help"])
        layout.addWidget(type_combo)
        
        # Значение
        layout.addWidget(QLabel("Значение (URL или путь к программе):"))
        value_edit = QLineEdit()
        value_edit.setPlaceholderText("https://... или calc.exe")
        layout.addWidget(value_edit)
        
        # Цвет
        layout.addWidget(QLabel("Цвет (HEX, например #3498db):"))
        color_edit = QLineEdit()
        color_edit.setPlaceholderText("#3498db")
        color_edit.setText("#3498db")
        layout.addWidget(color_edit)
        
        # Кнопки
        buttons = QDialogButtonBox(QDialogButtonBox.Ok | QDialogButtonBox.Cancel)
        buttons.accepted.connect(dialog.accept)
        buttons.rejected.connect(dialog.reject)
        layout.addWidget(buttons)
        
        dialog.setLayout(layout)
        
        if dialog.exec_() == QDialog.Accepted:
            new_cmd = {
                "name": name_edit.text(),
                "icon": icon_edit.text() or "🔹",
                "type": type_combo.currentText(),
                "value": value_edit.text(),
                "color": color_edit.text() or "#3498db"
            }
            
            if new_cmd["name"] and new_cmd["value"]:
                self.panel.commands.append(new_cmd)
                self.panel.save_commands()
                self.update_commands_list()
                self.panel.setup_ui()  # Обновляем панель
    
    def edit_command(self):
        """Редактирование команды"""
        current = self.commands_list.currentItem()
        if not current:
            QMessageBox.warning(self, "Внимание", "Выберите сценарий для редактирования")
            return
        
        cmd = current.data(Qt.UserRole)
        index = self.panel.commands.index(cmd)
        
        # Диалог редактирования (аналогично добавлению)
        dialog = QDialog(self)
        dialog.setWindowTitle("Редактирование сценария")
        dialog.setFixedSize(500, 400)
        
        layout = QVBoxLayout()
        
        layout.addWidget(QLabel("Название:"))
        name_edit = QLineEdit(cmd["name"])
        layout.addWidget(name_edit)
        
        layout.addWidget(QLabel("Иконка:"))
        icon_edit = QLineEdit(cmd["icon"])
        icon_edit.setMaxLength(2)
        layout.addWidget(icon_edit)
        
        layout.addWidget(QLabel("Тип действия:"))
        type_combo = QComboBox()
        type_combo.addItems(["url", "program", "time", "help"])
        type_combo.setCurrentText(cmd["type"])
        layout.addWidget(type_combo)
        
        layout.addWidget(QLabel("Значение:"))
        value_edit = QLineEdit(cmd["value"])
        layout.addWidget(value_edit)
        
        layout.addWidget(QLabel("Цвет:"))
        color_edit = QLineEdit(cmd["color"])
        color_edit.setText(cmd.get("color", "#3498db"))
        layout.addWidget(color_edit)
        
        buttons = QDialogButtonBox(QDialogButtonBox.Ok | QDialogButtonBox.Cancel)
        buttons.accepted.connect(dialog.accept)
        buttons.rejected.connect(dialog.reject)
        layout.addWidget(buttons)
        
        dialog.setLayout(layout)
        
        if dialog.exec_() == QDialog.Accepted:
            self.panel.commands[index] = {
                "name": name_edit.text(),
                "icon": icon_edit.text() or cmd["icon"],
                "type": type_combo.currentText(),
                "value": value_edit.text(),
                "color": color_edit.text() or cmd.get("color", "#3498db")
            }
            self.panel.save_commands()
            self.update_commands_list()
            self.panel.setup_ui()
    
    def delete_command(self):
        """Удаление команды"""
        current = self.commands_list.currentItem()
        if not current:
            QMessageBox.warning(self, "Внимание", "Выберите сценарий для удаления")
            return
        
        cmd = current.data(Qt.UserRole)
        reply = QMessageBox.question(self, "Подтверждение", 
                                    f"Удалить сценарий '{cmd['name']}'?",
                                    QMessageBox.Yes | QMessageBox.No)
        if reply == QMessageBox.Yes:
            self.panel.commands.remove(cmd)
            self.panel.save_commands()
            self.update_commands_list()
            self.panel.setup_ui()
    
    def toggle_autostart(self, state):
        """Автозагрузка"""
        enabled = state == Qt.Checked
        self.set_autostart(enabled)
    
    def set_autostart(self, enabled):
        """Добавление в автозагрузку"""
        try:
            import winreg
            key = winreg.OpenKey(winreg.HKEY_CURRENT_USER,
                                r"Software\Microsoft\Windows\CurrentVersion\Run",
                                0, winreg.KEY_SET_VALUE)
            if enabled:
                winreg.SetValueEx(key, "MasonPanel", 0, winreg.REG_SZ,
                                 f'"{sys.executable}" "{__file__}"')
            else:
                try:
                    winreg.DeleteValue(key, "MasonPanel")
                except:
                    pass
            winreg.CloseKey(key)
        except:
            pass
    
    def closeEvent(self, event):
        event.ignore()
        self.hide()
        self.tray.showMessage(
            "Мейсон",
            "Приложение свернуто в трей. Нажмите Ctrl+M для вызова панели",
            QSystemTrayIcon.Information,
            2000
        )

if __name__ == "__main__":
    app = QApplication(sys.argv)
    app.setQuitOnLastWindowClosed(False)
    
    window = MainWindow()
    window.show()
    
    sys.exit(app.exec_())