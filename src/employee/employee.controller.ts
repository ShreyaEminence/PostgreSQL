import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { EmployeeService } from './employee.service';
import { Employee } from './employee.entity';
import { SupabaseAuthGuard } from 'src/auth/supabase-auth/supabase-auth.guard';

@Controller('employee')
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @UseGuards(SupabaseAuthGuard)
  @Get()
  async findEmployees() {
    return this.employeeService.findAllEmployees();
  }
  // use to filter or search data
  @Get('search')
  async searchEmployee(
    @Query('name') name?: string,
    @Query('department') department?: string,
  ) {
    return this.employeeService.filterEmployees({ name, department });
  }
  // both search and id get request are having parameters so keep search first
  @Get(':id')
  async findOneEmployee(@Param('id', ParseIntPipe) id: number) {
    return this.employeeService.findEmployeeById(id);
  }
  @Post()
  async AddNewEmployee(@Body() employee: Partial<Employee>) {
    return this.employeeService.createEmployee(employee);
  }
  @Put(':id')
  async updateEmployeedetails(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatedData: Partial<Employee>,
  ) {
    if (!id) {
      throw new BadRequestException('Please Send a valid Id');
    } else {
      return this.employeeService.updateEmployee(id, updatedData);
    }
  }

  @Delete(':id')
  async deleteEmployee(@Param('id', ParseIntPipe) id: number) {
    return this.employeeService.deleteEmployeeById(id);
  }
}
