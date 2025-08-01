import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Employee } from './employee.entity';
import { Repository } from 'typeorm';

@Injectable()
export class EmployeeService {
  constructor(
    @InjectRepository(Employee) private employeeRepo: Repository<Employee>,
  ) {}
  async findAllEmployees() {
    return this.employeeRepo.find();
  }
  async findEmployeeById(id: number) {
    const employee = await this.employeeRepo.findOneBy({ id });
    if (!employee) {
      throw new NotFoundException(`No Employee found with id : ${id}`);
    } else {
      return employee;
    }
  }
  async createEmployee(data: Partial<Employee>): Promise<Employee> {
    const emailExists = await this.employeeRepo.findOne({
      where: { email: data.email },
    });
    if (emailExists) {
      throw new ConflictException('Email already in use.');
    }
    const employee = this.employeeRepo.create({
      id: data.id,
      name: data.name,
      age: data.age,
      email: data.email,
      experience: data.experience,
      qualification: data.experience,
      postion: data.postion,
      department: data.department,
    });
    return this.employeeRepo.save(employee);
  }

  async updateEmployee(id: number, updatedData: Partial<Employee>) {
    const employee = await this.findEmployeeById(id);
    const updated = Object.assign(employee, updatedData);
    return this.employeeRepo.save(updated);
  }

  async deleteEmployeeById(id: number) {
    const result = await this.employeeRepo.delete(id);
    console.log(result);
    if (result.affected === 0) {
      throw new NotFoundException('Employee Not found');
    } else {
      return {
        message: 'Employee Deleted Successfully.',
      };
    }
  }

  async filterEmployees(filters: {
    name?: string;
    department?: string;
  }): Promise<Employee[]> {
    const query = this.employeeRepo.createQueryBuilder('employee');
    if (filters.name) {
      // ILIKE used to avoid case sensitivity
      query.andWhere('employee.name ILIKE :name', {
        // %% means find that search word in whole name wherever it exists
        // example - i search helly then name Noah Helly , Helly Shah , Noah Helly Shah all will be fetched.
        name: `%${filters.name}%`,
      });
    }
    // will fetch exact same
    if (filters.department) {
      query.andWhere('employee.department = :department', {
        department: `${filters.department}`,
      });
    }
    return query.getMany();
  }
}
