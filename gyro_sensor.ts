namespace sensors {

    export let gyroSensor: sensors.GyroSensor; // Гироскоп робота

    export function setGyroSensor(newGyroSensor: sensors.GyroSensor) {
        gyroSensor = newGyroSensor;
    }
}
