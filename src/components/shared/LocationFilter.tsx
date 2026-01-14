import { MapPin } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { LocationFilter as LocationFilterType } from '@/types';

interface LocationFilterProps {
  value: LocationFilterType;
  onChange: (filter: LocationFilterType) => void;
}

// Kenya regions/counties
const KENYA_REGIONS = [
  'Nairobi',
  'Mombasa',
  'Kisumu',
  'Nakuru',
  'Eldoret',
  'Machakos',
  'Kiambu',
  'Nyeri',
  'Kakamega',
  'Meru',
  'Thika',
  'Malindi',
];

const COUNTRIES = ['Kenya', 'Uganda', 'Tanzania', 'Rwanda'];

const LocationFilter = ({ value, onChange }: LocationFilterProps) => {
  return (
    <div className="bg-card rounded-lg border p-4">
      <div className="flex items-center gap-2 text-muted-foreground mb-3">
        <MapPin className="h-4 w-4 flex-shrink-0" />
        <span className="text-sm font-medium">Location</span>
      </div>
      
      <div className="flex flex-wrap gap-2">
        <Select
          value={value.country || 'all'}
          onValueChange={(val) => onChange({ 
            ...value, 
            country: val === 'all' ? undefined : val,
            region: undefined,
            city: undefined 
          })}
        >
          <SelectTrigger className="w-[120px] sm:w-[140px] h-9 text-sm">
            <SelectValue placeholder="Country" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            {COUNTRIES.map((country) => (
              <SelectItem key={country} value={country}>{country}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={value.region || 'all'}
          onValueChange={(val) => onChange({ 
            ...value, 
            region: val === 'all' ? undefined : val,
            city: undefined 
          })}
        >
          <SelectTrigger className="w-[120px] sm:w-[140px] h-9 text-sm">
            <SelectValue placeholder="Region" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            {KENYA_REGIONS.map((region) => (
              <SelectItem key={region} value={region}>{region}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {value.region && (
          <Select
            value={value.city || 'all'}
            onValueChange={(val) => onChange({ ...value, city: val === 'all' ? undefined : val })}
          >
            <SelectTrigger className="w-[120px] sm:w-[140px] h-9 text-sm">
              <SelectValue placeholder="Area" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value={value.region}>{value.region}</SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>
    </div>
  );
};

export default LocationFilter;
