'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Student } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

function RiskBadge({ score }: { score: number }) {
    let variant: 'destructive' | 'secondary' | 'default' = 'default';
    let text = 'Low';
    if (score > 70) {
        variant = 'destructive';
        text = 'High';
    } else if (score > 40) {
        variant = 'secondary';
        text = 'Medium';
    }

    return <Badge variant={variant}>{text}</Badge>
}

export function StudentsTable({ students }: { students: Student[] }) {
  const router = useRouter();

  const handleViewReport = (studentId: string) => {
    router.push(`/teacher/${studentId}`);
  };

  return (
    <Card>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">Age</TableHead>
              <TableHead className="hidden lg:table-cell">Language</TableHead>
              <TableHead>Risk</TableHead>
              <TableHead className="hidden md:table-cell">Confidence</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.uid}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className='hidden sm:flex'>
                      <AvatarFallback>{student.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="font-medium">{student.name}</div>
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell">{student.age}</TableCell>
                <TableCell className="hidden lg:table-cell">{student.language}</TableCell>
                <TableCell>
                    {student.report ? <RiskBadge score={student.report.riskScore} /> : <Badge variant="outline">N/A</Badge>}
                </TableCell>
                <TableCell className="hidden md:table-cell">{student.report ? `${student.report.confidence}%` : 'N/A'}</TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleViewReport(student.uid)}
                    disabled={!student.report}
                  >
                    View Report
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
