import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World! Mohammad Ibrahim are you here';
  }

  getTestData(): any {
    return {
      message: 'This is a test API',
      success: true,
      data: [
        { id: 1, name: 'Test User 1' },
        { id: 2, name: 'Test User 2' }
      ]
    };
  }
}
