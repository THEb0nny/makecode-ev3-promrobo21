// chassis.setMotors(motors.mediumB, motors.mediumC, true, false); // Установить моторы в шасси и установить свойства инверсии
// chassis.setSyncRegulatorGains(0.005, 0.0001, 0.5); // Установить параметры регулирования синхронизации моторов шасси
// chassis.setWheelDiametr(62.4); // Установить радиус колёс в шасси
// chassis.setBaseLength(172); // Установить размер базы шасси
// motions.setDistRollingAfterIntersection(45); // Установить дистанцию прокатки после перекрёстка в мм
// chassis.setBrakeSettleTime(100); // Время для стабилизации шасси после торможения
// motions.setSteeringAtSearchLineForLineFollowOneSensor(35);
// motions.setLineFollowOneSensorConditionMaxErr(40);

// // sensors.setColorSensorsAsLineSensors(sensors.color2, sensors.color3); // Установить датчики цвета в качестве датчиков линии
// sensors.setNxtLightSensorsAsLineSensors(sensors.nxtLight2, sensors.nxtLight3);
// sensors.setLineSensorsRawRefValues(2396, 1772, 1904, 1332); // Установить калибровочные значения чёрного и белого левого и правого датчика

// // [База 0]                                                                    [тупик] 
// //    │                                                                           ⁞
// //    │      (1)─────────────────(2)─────────────────(3)┄┄[тупик]                 |
// //    │       │                   │                   │                           |
// //    │       │                   │                  (6)───────────────(7)        |
// //    │       │                   │                   │                 │         |
// //    │      (4)─────────────────(5)                  │                (8)───────(9)
// //    │       │                   │                   │                 |         │   
// //    │       │                   │                   │                 |         │   
// //   (10)────(11)────────────────(12)                 │                 |         │   
// //    │       │                   │                   │                 |         │   
// //    │       │                  (13)────────────────(14)─────────────(15)        │   
// //    │       ▼                   │                                     │         │
// //    ▼    [тупик]                ▼                                     ▼         ▼   
// // [тупик]                     [тупик]                               [тупик]  [База 16]

// // НАВИГАЦИОННЫЙ ГРАФ: КАРТА РРО 2026 (17 узлов)
// navigation.setNodesCount(17);
// navigation.buildGraph([
//     // ВЫХОД ИЗ БАЗЫ 1 (0)
//     { a: 0, b: 10, direction: NavDirection.DownUp, weight: 380},
//     // navigation.createPath(0, 10, NavDirection.DownUp, 380),
//     // ВЕРХНИЙ КОНТУР
//     navigation.createPath(1, 2, NavDirection.RightLeft, 435),
//     navigation.createPath(2, 3, NavDirection.RightLeft, 445),
//     navigation.createBranch(3, NavDirection.Right), // тупик вправо над аркой
//     // ВЕРХНИЕ ВЕРТИКАЛИ
//     navigation.createPath(1, 4, NavDirection.DownUp, 320),
//     navigation.createPath(2, 5, NavDirection.DownUp, 320),
//     navigation.createPath(3, 6, NavDirection.DownUp, 250),
//     // СРЕДНЯЯ ПЕРЕМЫЧКА СЛЕВА
//     navigation.createPath(4, 5, NavDirection.RightLeft, 435),
//     // ОБЪЕЗД СПРАВА ВВЕРХУ
//     navigation.createPath(6, 7, NavDirection.RightLeft, 440),
//     navigation.createPath(7, 8, NavDirection.DownUp, 220),
//     // ДОРОЖКА ПОД ДЕВОЧКОЙ СПРАВА
//     navigation.createPath(8, 9, NavDirection.RightLeft, 330),
//     navigation.createBranch(9, NavDirection.Up), // тупик вверх вдоль края
//     // Съезд к Базе 2 (16)
//     navigation.createPath(9, 16, NavDirection.DownUp, 230),
//     // ВЕРТИКАЛИ К ЦЕНТРАЛЬНОЙ МАГИСТРАЛИ
//     navigation.createPath(4, 11, NavDirection.DownUp, 320),
//     navigation.createPath(5, 12, NavDirection.DownUp, 320),
//     navigation.createPath(6, 14, NavDirection.DownUp, 565), // длинная вертикаль справа от арки
//     navigation.createPath(8, 15, NavDirection.DownUp, 345),
//     // ЦЕНТРАЛЬНАЯ ГОРИЗОНТАЛЬ (ЗОНА КРЕСТА)
//     navigation.createPath(10, 11, NavDirection.RightLeft, 335),
//     navigation.createBranch(10, NavDirection.Down), // тупик вниз к черному квадрату
//     navigation.createPath(11, 12, NavDirection.RightLeft, 435),
//     navigation.createBranch(11, NavDirection.Down), // тупик вниз к черному квадрату (крест на 11!)
//     // ПЕРЕХОД К НИЖНЕЙ МАГИСТРАЛИ
//     navigation.createPath(12, 13, NavDirection.DownUp, 170),
//     // НИЖНЯЯ МАГИСТРАЛЬ
//     navigation.createPath(13, 14, NavDirection.RightLeft, 445),
//     navigation.createBranch(13, NavDirection.Down), // тупик вниз к черному квадрату
//     navigation.createPath(14, 15, NavDirection.RightLeft, 440),
//     navigation.createBranch(15, NavDirection.Down)  // тупик вниз к черному квадрату
// ]);

// function Main2() {
//     sensors.preparationLineSensor(); // Подготовить датчики линии к работе

//     brick.buttonEnter.pauseUntil(ButtonEvent.Pressed); // Ждать кнопку

//     // Старт на Базе 1 (узел 0), робот смотрит вниз (270°) на узел 10
//     navigation.setCurrentPosition(0);
//     navigation.setCurrentDirection(NavDirection.Down);
    
//     // Тестовый поиск пути
//     let path: number[] = [];

//     path = navigation.algorithmBFS(0, 16);
//     console.log(`Путь из Базы 1 в Базу 2: ${path.join(' -> ')}`);

//     navigation.followLineByPath(path, AfterLineMotion.SmoothRolling, {
//         vStartMove: 30, 
//         vMaxMove: 60, 
//         vTurn: 60, 
//         // accelStartDist: 30, 
//         Kp: 0.1, 
//         Kd: 0.5,
//         KpSide: 0.2,
//         KdSide: 0.5
//     });

//     brick.buttonEnter.pauseUntil(ButtonEvent.Pressed); // Ждать кнопку

//     path = navigation.algorithmDijkstra(16, 13);
//     console.log(`Путь из Базы 2 в 13: ${path.join(' -> ')}`);
//     navigation.followLineByPath(path, AfterLineMotion.SmoothRolling);
// }

// Main2();