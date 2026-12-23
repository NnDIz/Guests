const rooms = {
    // ГОСТИНАЯ (центр) - основная
    living: {
        name: 'ГОСТИНАЯ',
        x: 0,
        y: -ROOM_HEIGHT,
        width: ROOM_WIDTH,
        height: ROOM_HEIGHT,
        
        walls: [
            // СВЕРХУ В ВАННУЮ
            { x: 0, y: -ROOM_HEIGHT, w: 320, h: 40 },
            { x: ROOM_WIDTH-355, y: -ROOM_HEIGHT, w: 350, h: 40 },

            { x: 0, y: -ROOM_HEIGHT, w: 16, h: 200},
            { x: 0, y: -ROOM_HEIGHT+300, w: 16, h: 300},

            // ВПРАВО НА КУХНЮ
            { x: ROOM_WIDTH - 16, y: -ROOM_HEIGHT, w: 16, h: ROOM_HEIGHT / 2 - 100},
            { x: ROOM_WIDTH - 16, y: -ROOM_HEIGHT + 300, w: 16, h: ROOM_HEIGHT / 2 + 400},
            
            // АРКА МЕЖДУ ГОСТИНОЙ И ГОСТИНОЙ 2
            { x: 0, y: 0, w: 250, h: 16 },
            { x: 0, y: ROOM_HEIGHT - 16, w: 250, h: 16 },
            { x: ROOM_WIDTH - 250, y: 0, w: 250, h: 16 },
            { x: ROOM_WIDTH - 250, y: ROOM_HEIGHT - 16, w: 250, h: 16 },
        ],
        
        lights: [
            {
                x: 250,
                y: -575,
                radius: 130,
                intensity: 0.8,
                sprite: 'Lights_lamp_1',
                width: 40,
                height: 40
            },
            {
                x: 500,
                y: -575,
                radius: 130,
                intensity: 0.8,
                sprite: 'Lights_lamp_1',
                width: 40,
                height: 40
            }
        ],

        furniture: [
            {
                centerX: 700,
                centerY: -480,
                width: 160,
                height: 160,
                sprite: 'Chair',
                collisionWidth: 120,
                collisionHeight: 120,
                collision: true,
            },
            {
                centerX: 600,
                centerY: -480,
                width: 80,
                height: 140,
                sprite: 'Lights_lamp_2',
                collisionWidth: 80,
                collisionHeight: 140,
                collision: true,
            },
        ],
        
        ambient: 0.3
    },

    // ГОСТИНАЯ 2
    living2: {
        name: 'ГОСТИНАЯ 2',
        x: 0,
        y: 0,
        width: ROOM_WIDTH,
        height: ROOM_HEIGHT,
        
        walls: [
            { x: 0, y: 0, w: 16, h: ROOM_HEIGHT / 2},
            { x: 0, y: 390, w: 16, h: ROOM_HEIGHT / 4 + 70},
            { x: ROOM_WIDTH - 16, y: 0, w: 16, h: ROOM_HEIGHT },
            
            { x: 0, y: 0, w: 250, h: 40 },
            { x: ROOM_WIDTH - 250, y: 0, w: 250, h: 40 },
            
            { x: 0, y: ROOM_HEIGHT - 16, w: ROOM_WIDTH / 2 - 50, h: 16 },
            { x: ROOM_WIDTH / 2 + 30, y: ROOM_HEIGHT - 16, w: ROOM_WIDTH / 2.25, h: 16 },            
        ],
        
        lights: [
            {
                x: 200,
                y: 20,
                radius: 130,
                intensity: 0.8,
                sprite: 'Lights_lamp_1',
                width: 40,
                height: 40
            },
            {
                x: 600,
                y: 20,
                radius: 130,
                intensity: 0.8,
                sprite: 'Lights_lamp_1',
                width: 40,
                height: 40
            }
        ],

        furniture: [
                {centerX: 600,  // Центр дивана
                centerY: 300,  // Центр дивана
                width: 200,    // Ширина
                height: 160,    // Высота
                sprite: 'Living2_sofa',
                collisionWidth: 80,  
                collisionHeight: 180,
                collision: true,
                rotation: 90},

                {centerX: 740,
                centerY: 300,
                width: 200,    
                height: 120,    
                sprite: 'Living2_chest_of_drawers',
                rotation: 90,
                collisionWidth: 80,  
                collisionHeight: 200,
                collision: true},

                {centerX: 740,
                centerY: 300,
                width: 180,
                height: 50,
                sprite: 'Living2_tv',
                rotation: 90,
                collisionWidth: 50,  
                collisionHeight: 150,
                collision: true},

                {centerX: 400,
                centerY: 0,
                width: 480,
                height: 250,
                sprite: 'Living2_carpet',
                rotation: 90,
            },
        ],
        
        ambient: 0.3
    },

    // ВАННАЯ
    bathroom: {
        name: 'ВАННАЯ',
        x: 0,
        y: -2 * ROOM_HEIGHT,
        width: ROOM_WIDTH,
        height: ROOM_HEIGHT,
        
        walls: [
            { x: 0, y: -2*ROOM_HEIGHT-20, w: 800, h: 40},
            { x: 0, y: -2 * ROOM_HEIGHT / 2 - 10, w: 320, h: 16 },
            { x: ROOM_WIDTH-355, y: -2 * ROOM_HEIGHT / 2 - 10, w: 355, h: 16 },
            { x: 0, y: -2 * ROOM_HEIGHT, w: 16, h: ROOM_HEIGHT },
            { x: ROOM_WIDTH - 16, y: -2 * ROOM_HEIGHT, w: 16, h: ROOM_HEIGHT },
        ],
        
        lights: [
            {
                x: 300,
                y: -1200,
                radius: 130,
                intensity: 0.8,
                sprite: 'Lights_lamp_1',
                width: 40,
                height: 40
            }
        ],

        furniture: [
            {
                centerX: 400, 
                centerY: -897, 
                width: 780,    
                height: 580,    
                sprite: 'Bathroom_carpet',
            }
        ],
        ambient: 0.25
    },

    // СПАЛЬНЯ РОДИТЕЛЕЙ
    parents_bedroom: {
        name: 'СПАЛЬНЯ РОДИТЕЛЕЙ',
        x: -ROOM_WIDTH,
        y: -ROOM_HEIGHT,
        width: ROOM_WIDTH,
        height: ROOM_HEIGHT,
        
        walls: [
            { x: -ROOM_WIDTH, y: -ROOM_HEIGHT, w: ROOM_WIDTH, h: 40 },
            { x: -ROOM_WIDTH, y: -20, w: ROOM_WIDTH, h: 16 },
            { x: -ROOM_WIDTH, y: -ROOM_HEIGHT, w: 16, h: ROOM_HEIGHT },
            { x: -10, y: -ROOM_HEIGHT, w: 16, h: ROOM_HEIGHT / 2 - 100 },
            { x: -10, y: -ROOM_HEIGHT+300, w: 19, h: ROOM_HEIGHT / 2 + 200 },
        ],

        furniture: [
            {
                centerX: -350,  // Центр дивана
                centerY: -300,  // Центр дивана
                width: 600,    // Ширина
                height: 420,    // Высота
                sprite: 'ParentsBedroom_carpet',
            },
            {
                centerX: -640,  // Центр дивана
                centerY: -450,  // Центр дивана
                width: 330,    // Ширина
                height: 330,    
                collisionHeight: 230,
                collisionWidth: 300,
                collision: true,
                sprite: 'ParentsBedroom_bed',
            },
            {
                centerX: -710,  // Центр дивана
                centerY: -340,  // Центр дивана
                width: 250,    // Ширина
                height: 250,    
                collisionHeight: 150,
                collisionWidth: 120,
                collision: true,
                sprite: 'Drawer',
            },
            {
                centerX: -720,  // Центр дивана
                centerY: -420,  // Центр дивана
                width: 100,    // Ширина
                height: 100,    
                sprite: 'Lights_lamp_3',
            },
        ],
        
        lights: [
            {
                x: -300,
                y: -575,
                radius: 130,
                intensity: 0.8,
                sprite: 'Lights_lamp_1',
                width: 40,
                height: 40
            },
            {
                x: -720,
                y: -420,
                radius: 130,
                intensity: 0.8,
                sprite: 'Lights_lamp_3',
                width: 40,
                height: 40
            },
        ],
        
        ambient: 0.2
    },

    // МОЯ СПАЛЬНЯ
    my_bedroom: {
        name: 'МОЯ СПАЛЬНЯ',
        x: -ROOM_WIDTH,
        y: ROOM_HEIGHT - 600,
        width: ROOM_WIDTH,
        height: ROOM_HEIGHT,
        
        walls: [
            { x: -ROOM_WIDTH, y: ROOM_HEIGHT - 610, w: ROOM_WIDTH, h: 40 },
            { x: -ROOM_WIDTH, y: ROOM_HEIGHT - 16, w: ROOM_WIDTH, h: 16 },
            { x: -ROOM_WIDTH, y: ROOM_HEIGHT - 600, w: 16, h: ROOM_HEIGHT },
            { x: -10, y: 0, w: 16, h: 300 },
            { x: -10, y: 390, w: 16, h: 200 },
        ],

        furniture: [
            {
                centerX: -400,  // Центр дивана
                centerY: 300,  // Центр дивана
                width: 600,    // Ширина
                height: 420,    // Высота
                sprite: 'MyBedroom_carpet',
            },
            {
                centerX: -180,  // Центр дивана
                centerY: 150,  // Центр дивана
                width: 300,    // Ширина
                height: 190,    // Высота
                collisionHeight: 150,
                collisionWidth: 300,
                collision: true,
                sprite: 'MyBedroom_bed',
            },
            {
                centerX: -80,  // Центр дивана
                centerY: 220,  // Центр дивана
                width: 120,    // Ширина
                height: 120,    // Высота
                collisionHeight: 120,
                collisionWidth: 120,
                collision: true,
                sprite: 'Drawer_2',
            },
        ],
        
        lights: [
            {
                x: -400,
                y: 10,
                radius: 130,
                intensity: 0.8,
                sprite: 'Lights_lamp_1',
                width: 40,
                height: 40
            },
            {
                x: -80,
                y: 140,
                radius: 130,
                intensity: 0.8,
                sprite: 'Lights_lamp_3',
                width: 100,
                height: 100
            }
        ],
        
        ambient: 0.2
    },

    // КУХНЯ
    kitchen: {
        name: 'КУХНЯ',
        x: ROOM_WIDTH,
        y: -ROOM_HEIGHT,
        width: ROOM_WIDTH,
        height: ROOM_HEIGHT,
        
        walls: [
            { x: ROOM_WIDTH, y: -ROOM_HEIGHT, w: ROOM_WIDTH, h: 40 },
            { x: ROOM_WIDTH, y: -16, w: ROOM_WIDTH, h: 16 },
            { x: ROOM_WIDTH-10, y: -ROOM_HEIGHT, w: 16, h: ROOM_HEIGHT / 2 - 100},
            { x: ROOM_WIDTH-10, y: -ROOM_HEIGHT + 300, w: 16, h: ROOM_HEIGHT / 2},
            { x: ROOM_WIDTH * 2 - 16, y: -ROOM_HEIGHT, w: 16, h: ROOM_HEIGHT },
        ],
        
        lights: [
            {
                x: 1200,
                y: -575,
                radius: 130,
                intensity: 0.8,
                sprite: 'Lights_lamp_1',
                width: 40,
                height: 40
            }
        ],

        furniture: [
            {
                centerX: 1194,  // Центр дивана
                centerY: -287,  // Центр дивана
                width: 780,    // Ширина
                height: 545,    // Высота
                sprite: 'Kitchen_carpet',
            },
            {
                centerX: 1000,  // Центр дивана
                centerY: -520,  // Центр дивана
                width: 450,    // Ширина
                height: 200,    // Высота
                collisionHeight: 170,
                collisionWidth: 380,
                collision: true,
                sprite: 'Kitchen_furniture',
            }
        ],

        
        
        ambient: 0.25
    },

    // ПРИХОЖАЯ
    hall: {
        name: 'ПРИХОЖАЯ',
        x: 0,
        y: ROOM_HEIGHT,
        width: ROOM_WIDTH,
        height: ROOM_HEIGHT,
        
        walls: [
            { x: 0, y: ROOM_HEIGHT * 2 - 16, w: ROOM_WIDTH, h: 16 },
            { x: 0, y: ROOM_HEIGHT, w: 16, h: ROOM_HEIGHT },
            { x: ROOM_WIDTH - 16, y: ROOM_HEIGHT, w: 16, h: ROOM_HEIGHT },
            { x: 0, y: ROOM_HEIGHT-12, w: 350, h: 40 },
            { x: 430, y: ROOM_HEIGHT-12, w: 370, h: 40 },
        ],
        
        lights: [
            {
                x: 500,
                y: 610,
                radius: 130,
                intensity: 0.8,
                sprite: 'Lights_lamp_1',
                width: 40,
                height: 40
            },
            {
                x: 300,
                y: 610,
                radius: 130,
                intensity: 0.8,
                sprite: 'Lights_lamp_1',
                width: 40,
                height: 40
            }
        ],
        
        ambient: 0.2
    }
};