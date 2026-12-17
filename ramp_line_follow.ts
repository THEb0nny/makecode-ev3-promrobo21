namespace motions {

    export let rampLineFollowToDistance2SensorStartV = 20; // Переменная для хранения минимальной скорости на старте при движения по линии двумя датчиками
    export let rampLineFollowToDistance2SensorMaxV = 60; // Переменная для хранения максимальной скорости при движения по линии двумя датчиками
    export let rampLineFollowToDistance2SensorFinishV = 20; // Переменная для хранения минимальной скорости при окончании движения по линии двумя датчиками
    export let rampLineFollowToDistance2SensorKp = 0.4; // Переменная для хранения коэффицента пропорционального регулятора при движения по линии двумя датчиками
    export let rampLineFollowToDistance2SensorKi = 0; // Переменная для хранения коэффицента интегорального регулятора при движения по линии двумя датчиками
    export let rampLineFollowToDistance2SensorKd = 0; // Переменная для хранения коэффицента дифференциального регулятора при движения по линии двумя датчиками
    export let rampLineFollowToDistance2SensorKf = 0; // Переменная для хранения коэффицента фильтра дифференциального регулятора при движения по линии двумя датчиками

    export let rampLineFollowCrossIntersection2SensorStartV = 20; // Переменная для хранения минимальной скорости на старте при движения по линии двумя датчиками
    export let rampLineFollowCrossIntersection2SensorMaxV = 60; // Переменная для хранения максимальной скорости при движения по линии двумя датчиками
    export let rampLineFollowCrossIntersection2SensorAfterDistV = 20; // Переменная для хранения минимальной скорости при окончании движения по линии двумя датчиками
    export let rampLineFollowCrossIntersection2SensorKp = 0.4; // Переменная для хранения коэффицента пропорционального регулятора при движения по линии двумя датчиками
    export let rampLineFollowCrossIntersection2SensorKi = 0; // Переменная для хранения коэффицента интегорального регулятора при движения по линии двумя датчиками
    export let rampLineFollowCrossIntersection2SensorKd = 0; // Переменная для хранения коэффицента дифференциального регулятора при движения по линии двумя датчиками
    export let rampLineFollowCrossIntersection2SensorKf = 0; // Переменная для хранения коэффицента фильтра дифференциального регулятора при движения по линии двумя датчиками

    // Вспомогательная функция движения по линии на расстояние при обнаружении линии, для съезда с линии и последующего движения по ней с замедлением
    export function rampRollingLineFollowingByTwoSensors(rollingDist: number, speed: number, braking: MotionBraking, debug: boolean = false) {
        const mRotDecelCalc = Math.distanceToTicks(Math.abs(rollingDist)); // Расчитываем расстояние замедления

        advmotctrls.accTwoEncLinearMotionConfig(0, speed, motions.getMinPwrAtEndMovement(), mRotDecelCalc, 0, mRotDecelCalc, false);

        const emlPrev = chassis.leftMotor.angle(); // Значения с энкодеров моторов до запуска
        const emrPrev = chassis.rightMotor.angle();

        let prevTime = control.micros(); // Переменная времени за предыдущую итерацию цикла
        while (true) {
            const currTime = control.micros(); // Текущее время
            const dt = (currTime - prevTime) / 1000; // Время за которое выполнился цикл
            prevTime = currTime; // Новое время в переменную предыдущего времени
            const eml = chassis.leftMotor.angle() - emlPrev; // Значения с энкодеров моторов
            const emr = chassis.rightMotor.angle() - emrPrev;
            const out = advmotctrls.accTwoEncLinearMotionCompute(eml, emr);
            if (out.isDone) break; // Проверка условия окончания
            const refLeftLS = sensors.getNormalizedReflectionValue(LineSensor.Left); // Нормализованное значение с левого датчика линии
            const refRightLS = sensors.getNormalizedReflectionValue(LineSensor.Right); // Нормализованное значение с правого датчика линии
            const error = refLeftLS - refRightLS; // Ошибка регулирования
            const u = pidLineFollow.compute(dt <= 0 ? 1 : dt, -error); // Управляющее воздействие
            chassis.regulatorSteering(u, out.pwr); // Команда моторам
            if (debug) printDubugLineFollow(refLeftLS, refRightLS, error, u, dt);
            control.pauseUntilTimeUs(currTime, 1000); // Ожидание выполнения цикла в мкс
        }
        actionAfterMotion(braking); // Действие после алгоритма движения
    }
}

namespace motions {

    /**
     * Движение по линии на расстояние в мм с ускорением и замедлением.
     * Расстояние ускорения, расстояние замедления не могут быть в сумме больше, чем общая дистанция.
     * @param totalDist общее расстояние движения в мм, eg: 400
     * @param accelDist расстояние ускорения в мм, eg: 100
     * @param decelDist расстояние замедления в мм, eg: 150
     * @param braking тип торможения, eg: MotionBraking.Hold
     * @param debug отладка, eg: false
     */
    //% blockId="RampLineFollowToDistanceByTwoSensors"
    //% help=github:theb0nny/makecode-ev3-promrobo21/docs/line-follow/ramp-follow-to-distance
    //% block="ramp line follow to distance $totalDist mm acceleration $accelDist deceleration $decelDist|с действием после $braking||params: $params|debug $debug"
    //% block.loc.ru="движение по линии на расстояние $totalDist мм с ускорением $accelDist замеделнием $decelDist|с действием после $braking||параметры: $params|отладка $debug"
    //% inlineInputMode="inline"
    //% expandableArgumentMode="enabled"
    //% debug.shadow="toggleOnOff"
    //% params.shadow="RampLineFollowEmptyParams"
    //% weight="78"
    //% subcategory="По линии"
    //% group="Движение по линии на расстояние с ускорениями"
    export function rampLineFollowToDistanceByTwoSensors(totalDist: number, accelDist: number, decelDist: number, braking: MotionBraking, params?: params.RampLineFollow, debug: boolean = false) {
        if (totalDist < 0 || accelDist < 0 || decelDist < 0 || Math.abs(accelDist) + Math.abs(decelDist) > totalDist) {
            chassis.stop();
            console.log("Error: the distance values are negative or the sum of the acceleration and deceleration distances is greater than the total distance!");
            control.assert(false, 6);
        } else if (totalDist == 0) {
            chassis.stop();
            return;
        }

        if (params) { // Если были переданы параметры
            if (params.vStart >= 0) rampLineFollowToDistance2SensorStartV = Math.abs(params.vStart);
            if (params.vMax >= 0) rampLineFollowToDistance2SensorMaxV = Math.abs(params.vMax);
            if (params.vFinish >= 0) rampLineFollowToDistance2SensorFinishV = Math.abs(params.vFinish);
            if (params.Kp >= 0) rampLineFollowToDistance2SensorKp = Math.abs(params.Kp);
            if (params.Ki >= 0) rampLineFollowToDistance2SensorKi = Math.abs(params.Ki);
            if (params.Kd >= 0) rampLineFollowToDistance2SensorKd = Math.abs(params.Kd);
            if (params.Kf >= 0) rampLineFollowToDistance2SensorKf = Math.abs(params.Kf);
        }

        pidLineFollow.setGains(rampLineFollowToDistance2SensorKp, rampLineFollowToDistance2SensorKi, rampLineFollowToDistance2SensorKd); // Установка коэффицентов ПИД регулятора
        pidLineFollow.setDerivativeFilter(rampLineFollowToDistance2SensorKf); // Установить фильтр дифференциального регулятора
        pidLineFollow.setControlSaturation(-200, 200); // Установка интервала ПИД регулятора
        pidLineFollow.setPoint(0); // Установить нулевую уставку регулятору
        pidLineFollow.reset(); // Сброс ПИД регулятора

        const mRotAccelCalc = Math.distanceToTicks(Math.abs(accelDist)); // Расчитываем расстояние ускорения
        const mRotDecelCalc = Math.distanceToTicks(Math.abs(decelDist)); // Расчитываем расстояние замедления
        const mRotTotalCalc = Math.distanceToTicks(Math.abs(totalDist)); // Рассчитываем общюю дистанцию

        advmotctrls.accTwoEncLinearMotionConfig(rampLineFollowToDistance2SensorStartV, rampLineFollowToDistance2SensorMaxV, rampLineFollowToDistance2SensorFinishV, mRotTotalCalc, mRotAccelCalc, mRotDecelCalc, false);

        const emlPrev = chassis.leftMotor.angle(); // Значения с энкодеров моторов до запуска
        const emrPrev = chassis.rightMotor.angle();

        const delayDt = getLineFollowLoopDt() * 1000; // Переменная регулирования цикла в мкс

        let prevTime = control.micros(); // Переменная времени за предыдущую итерацию цикла
        while (true) {
            const currTime = control.micros(); // Текущее время
            const dt = (currTime - prevTime) / 1000; // Время за которое выполнился цикл
            prevTime = currTime; // Новое время в переменную предыдущего времени
            const eml = chassis.leftMotor.angle() - emlPrev; // Значения с энкодеров моторов
            const emr = chassis.rightMotor.angle() - emrPrev;
            const out = advmotctrls.accTwoEncLinearMotionCompute(eml, emr);
            if (out.isDone) break; // Проверка условия окончания
            const refLeftLS = sensors.getNormalizedReflectionValue(LineSensor.Left); // Нормализованное значение с левого датчика линии
            const refRightLS = sensors.getNormalizedReflectionValue(LineSensor.Right); // Нормализованное значение с правого датчика линии
            const error = refLeftLS - refRightLS; // Ошибка регулирования
            const u = pidLineFollow.compute(dt <= 0 ? 1 : dt, -error); // Управляющее воздействие
            chassis.regulatorSteering(u, out.pwr); // Команда моторам
            if (debug) printDubugLineFollow(refLeftLS, refRightLS, error, u, dt);
            control.pauseUntilTimeUs(currTime, delayDt); // Ожидание выполнения цикла в мкс
        }
        if (braking != MotionBraking.Continue) music.playToneInBackground(262, 250); // Издаём сигнал завершения
        const endV = decelDist > 0 ? rampLineFollowToDistance2SensorFinishV : rampLineFollowToDistance2SensorMaxV;
        actionAfterMotion(braking, endV); // Действие после алгоритма движения
    }

    /**
     * Функция движения по линии до перекрёстка думя датчиками с ускорениями и замедлениями.
     * @param totalDist общее расстояние движения в мм, eg: 400
     * @param accelDist расстояние ускорения в мм, eg: 100
     * @param decelDist расстояние замедления в мм, eg: 150
     * @param actionAfterMotion действие после перекрёстка, eg: AfterLineMotion.Rolling
     * @param debug отладка, eg: false
     */
    //% blockId="RampLineFollowToCrossIntersection"
    //% help=github:theb0nny/makecode-ev3-promrobo21/docs/line-follow/ramp-follow-to-cross-intersection
    //% block="движение по линии до перекрёстка на расстояние $totalDist мм с ускорением $accelDist замеделнием $decelDist c действием после $actionAfterMotion||params: $params|debug $debug"
    //% block.loc.ru="движение по линии до перекрёстка на расстояние $totalDist мм с ускорением $accelDist замеделнием $decelDist c действием после $actionAfterMotion||параметры: $params|отладка $debug"
    //% inlineInputMode="inline"
    //% expandableArgumentMode="enabled"
    //% debug.shadow="toggleOnOff"
    //% params.shadow="RampLineFollowToCrossEmptyParams"
    //% weight="99"
    //% subcategory="По линии"
    //% group="Движение по линии до перекрёстка c фазами"
    export function rampLineFollowToCrossIntersection(totalDist: number, accelDist: number, decelDist: number, actionAfterMotion: AfterLineMotion, params?: params.RampLineFollowToCross, debug: boolean = false) {
        if (totalDist < 0 || accelDist < 0 || decelDist < 0 || Math.abs(accelDist) + Math.abs(decelDist) > totalDist) {
            chassis.stop();
            console.log("Error: the distance values are negative or the sum of the acceleration and deceleration distances is greater than the total distance!");
            control.assert(false, 6);
        } else if (totalDist == 0) {
            chassis.stop();
            return;
        }
        
        if (params) { // Если были переданы параметры
            if (params.vStart >= 0) rampLineFollowCrossIntersection2SensorStartV = Math.abs(params.vStart);
            if (params.vMax >= 0) rampLineFollowCrossIntersection2SensorMaxV = Math.abs(params.vMax);
            if (params.vAfterDist >= 0) rampLineFollowCrossIntersection2SensorAfterDistV = Math.abs(params.vAfterDist);
            if (params.Kp >= 0) rampLineFollowCrossIntersection2SensorKp = Math.abs(params.Kp);
            if (params.Ki >= 0) rampLineFollowCrossIntersection2SensorKi = Math.abs(params.Ki);
            if (params.Kd >= 0) rampLineFollowCrossIntersection2SensorKd = Math.abs(params.Kd);
            if (params.Kf >= 0) rampLineFollowCrossIntersection2SensorKf = Math.abs(params.Kf);
        }
        if (rampLineFollowCrossIntersection2SensorAfterDistV == 0) {
            console.log("Warning: vAfterDist is 0. vMax will be used to continue motion until the cross intersection.");
            rampLineFollowCrossIntersection2SensorAfterDistV = rampLineFollowCrossIntersection2SensorMaxV;
        }

        pidLineFollow.setGains(rampLineFollowCrossIntersection2SensorKp, rampLineFollowCrossIntersection2SensorKi, rampLineFollowCrossIntersection2SensorKd); // Установка коэффицентов ПИД регулятора
        pidLineFollow.setDerivativeFilter(rampLineFollowCrossIntersection2SensorKf); // Установить фильтр дифференциального регулятора
        pidLineFollow.setControlSaturation(-200, 200); // Установка интервала ПИД регулятора
        pidLineFollow.setPoint(0); // Установить нулевую уставку регулятору
        pidLineFollow.reset(); // Сброс ПИД регулятора

        const mRotAccelCalc = Math.distanceToTicks(Math.abs(accelDist)); // Расчитываем расстояние ускорения
        const mRotDecelCalc = Math.distanceToTicks(Math.abs(decelDist)); // Расчитываем расстояние замедления
        const mRotTotalCalc = Math.distanceToTicks(Math.abs(totalDist)); // Рассчитываем общюю дистанцию

        advmotctrls.accTwoEncLinearMotionConfig(rampLineFollowCrossIntersection2SensorStartV, rampLineFollowCrossIntersection2SensorMaxV, rampLineFollowCrossIntersection2SensorAfterDistV, mRotTotalCalc, mRotAccelCalc, mRotDecelCalc, false);

        const emlPrev = chassis.leftMotor.angle(); // Значения с энкодеров моторов до запуска
        const emrPrev = chassis.rightMotor.angle();

        const delayDt = getLineFollowLoopDt() * 1000; // Переменная регулирования цикла в мкс

        let prevTime = control.micros(); // Переменная времени за предыдущую итерацию цикла
        while (true) {
            const currTime = control.micros(); // Текущее время
            const dt = (currTime - prevTime) / 1000; // Время за которое выполнился цикл
            prevTime = currTime; // Новое время в переменную предыдущего времени
            const eml = chassis.leftMotor.angle() - emlPrev; // Значения с энкодеров моторов
            const emr = chassis.rightMotor.angle() - emrPrev;
            const out = advmotctrls.accTwoEncLinearMotionCompute(eml, emr);
            const refLeftLS = sensors.getNormalizedReflectionValue(LineSensor.Left); // Нормализованное значение с левого датчика линии
            const refRightLS = sensors.getNormalizedReflectionValue(LineSensor.Right); // Нормализованное значение с правого датчика линии
            if (out.isDone && refLeftLS < getLineFollowRefThreshold() && refRightLS < getLineFollowRefThreshold()) break; // Проверка условия окончания движения на расстояние и на перекрёсток
            if (out.isDone) out.pwr = rampLineFollowCrossIntersection2SensorAfterDistV; // Устанавливаем скорость фишиша для продолжения движения
            const error = refLeftLS - refRightLS; // Ошибка регулирования
            const u = pidLineFollow.compute(dt <= 0 ? 1 : dt, -error); // Управляющее воздействие
            chassis.regulatorSteering(u, out.pwr); // Команда моторам
            if (debug) printDubugLineFollow(refLeftLS, refRightLS, error, u, dt);
            control.pauseUntilTimeUs(currTime, delayDt); // Ожидание выполнения цикла в мкс
        }
        music.playToneInBackground(262, 250); // Издаём сигнал завершения
        motions.actionAfterLineMotion({ actionAfterMotion, v: rampLineFollowCrossIntersection2SensorAfterDistV }); // Действие после алгоритма движения
    }
}