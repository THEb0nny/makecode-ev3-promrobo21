namespace chassis {

    let gyroSensor: sensors.GyroSensor; // Гироскоп робота

    const pidGyroTurn = new automation.PIDController(); // PID для поворота по гироскопу
    let gyroTurnKp = 1.5;
    let gyroTurnKi = 0;
    let gyroTurnKd = 0;
    let gyroTurnKf = 0;
    

    function setGyroSensor(newGyroSensor: sensors.GyroSensor) {
        gyroSensor = newGyroSensor;
    }

    function gyroSpinTurn(deg: number, maxV: number, timeOut?: number, params?: params.LineFollow) {
        if (deg == 0 || maxV == 0) {
            stop(Braking.Hold);
            return;
        }
        if (!gyroSensor) {
            console.log("Error: gyroSensor is not set!");
            stop(Braking.Hold);
            return;
        }
        if (params) {
            if (params.Kp >= 0) gyroTurnKp = Math.abs(params.Kp);
            if (params.Ki >= 0) gyroTurnKi = Math.abs(params.Ki);
            if (params.Kd >= 0) gyroTurnKd = Math.abs(params.Kd);
            if (params.Kf >= 0) gyroTurnKf = Math.abs(params.Kf);
        }
        if (maxV < 0) console.log(`Warning: maxV is negative (${maxV}). Using absolute value.`);

        maxV = Math.constrain(Math.abs(maxV) >> 0, 0, 100); // Берём модуль скорости, ограничиваем от 0 до 100 и отсекаем дробную часть
        if (maxV == 0) {
            stop(Braking.Hold);
            return;
        }

        const absDeg = Math.abs(deg);
        const dirSign = Math.sign(deg);

        pidGyroTurn.setGains(gyroTurnKp, gyroTurnKi, gyroTurnKd); // Установка коэффициентов ПИД регулятора по гироскопу
        pidGyroTurn.setDerivativeFilter(gyroTurnKf); // Установить фильтр дифференциального регулятора
        pidGyroTurn.setControlSaturation(-maxV, maxV); // Ограничение управляющего воздействия по maxV
        pidGyroTurn.setPoint(absDeg); // Целевой угол поворота по модулю
        pidGyroTurn.reset(); // Сбросить регулятор

        pidChassisSync.setGains(getSyncRegulatorKp(), getSyncRegulatorKi(), getSyncRegulatorKd()); // Установка коэффицентов ПИД регулятора
        pidChassisSync.setDerivativeFilter(getSyncRegulatorKf()); // Установить фильтр дифференциального регулятора
        pidChassisSync.setControlSaturation(-100, 100); // Установка интервалов регулирования
        pidChassisSync.setPoint(0); // Установить нулевую уставку регулятору
        pidChassisSync.reset(); // Сбросить регулятор

        const emlPrev = leftMotor.angle(); // Считываем значение с энкодера с левого двигателя, правого двигателя перед запуском
        const emrPrev = rightMotor.angle();
        const startGyroAngle = gyroSensor.angle(); // Начальный угол гироскопа (поворот вправо считается положительным)

        const timeOutUs = timeOut ? timeOut * 1000 : 0; // Перевод timeout в микросекунды

        let prevTime = control.micros(); // Переменная для хранения предыдущего времени для цикла регулирования
        const startTime = prevTime; // Стартовое время алгоритма
        while (true) {
            const currTime = control.micros();
            const dt = (currTime - prevTime) / 1000;
            const safeDt = dt <= 0 ? 1 : dt;
            prevTime = currTime;
            if (timeOutUs && currTime - startTime >= timeOutUs) break; // Выход из алгоритма, если время вышло
            const turnedDeg = (gyroSensor.angle() - startGyroAngle) * dirSign;
            if (turnedDeg >= absDeg) break; // Выход по достижении целевого угла гироскопа
            const currV = Math.constrain(Math.round(pidGyroTurn.compute(safeDt, turnedDeg)), 0, maxV);
            if (currV == 0) {
                setPower(0, 0);
                control.pauseUntilTimeUs(currTime, 1000); // Ожидание выполнения цикла в мкс
                continue;
            }
            const vLeft = currV * dirSign;
            const vRight = -currV * dirSign;
            const eml = leftMotor.angle() - emlPrev;
            const emr = rightMotor.angle() - emrPrev;
            const errorRaw = advmotctrls.getErrorSyncMotors(eml, emr, vLeft, vRight);
            const error = Math.constrain(errorRaw, -1000, 1000);
            const u = pidChassisSync.compute(safeDt, -error);
            const powers = advmotctrls.getPwrSyncMotors(u, vLeft, vRight);
            setPower(powers.pwrLeft, powers.pwrRight);
            control.pauseUntilTimeUs(currTime, 1000); // Ожидание выполнения цикла в мкс
        }
        stop(Braking.Hold); // Удерживание при торможении
    }
}
